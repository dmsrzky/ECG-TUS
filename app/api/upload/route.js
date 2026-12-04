// Dipanggil aplikasi Raspi setelah tiap pemeriksaan.
//   POST /api/upload   Authorization: Bearer <kunci alat>
//   multipart: meta (JSON), pdf (file, opsional)
// Idempotent: sesi dengan uid yang sama tidak disimpan dua kali (Raspi boleh mengulang).
import { NextResponse } from "next/server";
import { db, logAkses } from "@/lib/db";
import { clientIp, normKode, sha256 } from "@/lib/auth";

const MAKS_PDF = 4 * 1024 * 1024;           // batas body Vercel ~4,5 MB

const num = (v, lo = -1e6, hi = 1e6) => {
  const x = Number(v);
  return v === null || v === undefined || !Number.isFinite(x) ? null : Math.min(hi, Math.max(lo, x));
};
const str = (v, n = 200) => (v === null || v === undefined ? null : String(v).slice(0, n));
const strList = (v, n = 20) => (Array.isArray(v) ? v.slice(0, n).map((s) => String(s).slice(0, 300)) : []);

function jsonErr(msg, code = 400) {
  return NextResponse.json({ ok: false, error: msg }, { status: code });
}

export async function POST(req) {
  const auth = req.headers.get("authorization") || "";
  const kunci = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!kunci) return jsonErr("kunci alat tidak ada", 401);
  const sql = db();
  const [alat] = await sql`select id, nama, aktif from alat where kunci_hash = ${sha256(kunci)}`;
  if (!alat || !alat.aktif) return jsonErr("kunci alat salah atau dinonaktifkan", 401);

  let form, meta;
  try {
    form = await req.formData();
    meta = JSON.parse(String(form.get("meta") || ""));
  } catch {
    return jsonErr("meta JSON tidak valid");
  }
  const P = meta.pasien || {}, S = meta.sesi || {};
  const kode = normKode(P.kode);
  const uid = str(S.uid, 80);
  if (!/^[A-Z0-9]{6,12}$/.test(kode)) return jsonErr("kode pasien tidak valid");
  if (!uid) return jsonErr("uid sesi kosong");
  if (!/^scrypt\$\d+\$\d+\$\d+\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/.test(P.pin_hash || "")) return jsonErr("pin_hash tidak valid");
  const mulai = new Date(S.mulai_at);
  if (Number.isNaN(mulai.getTime())) return jsonErr("mulai_at tidak valid");
  const mode = Number(S.mode) === 10 ? 10 : 5;
  const jk = P.jenis_kelamin === "L" || P.jenis_kelamin === "P" ? P.jenis_kelamin : null;
  const usia = num(P.usia, 0, 130);

  let pdf = form.get("pdf");
  let pdfBuf = null;
  if (pdf && typeof pdf === "object" && "arrayBuffer" in pdf) {
    if (pdf.size > MAKS_PDF) return jsonErr("PDF terlalu besar", 413);
    pdfBuf = Buffer.from(await pdf.arrayBuffer());
    if (pdfBuf.subarray(0, 5).toString() !== "%PDF-") return jsonErr("file bukan PDF");
  }

  const hasil = await sql.begin(async (tx) => {
    // pasien: dibuat kalau belum ada. PIN hanya dipasang saat dibuat (reset PIN lewat admin tidak tertimpa).
    const [p] = await tx`
      insert into pasien (kode, nama, usia, jenis_kelamin, pin_hash, persetujuan_at)
      values (${kode}, ${str(P.nama, 60) || ""}, ${usia}, ${jk}, ${P.pin_hash}, ${P.persetujuan_at ? new Date(P.persetujuan_at) : null})
      on conflict (kode) do update set
        nama = case when excluded.nama <> '' then excluded.nama else pasien.nama end,
        usia = coalesce(excluded.usia, pasien.usia),
        jenis_kelamin = coalesce(excluded.jenis_kelamin, pasien.jenis_kelamin),
        persetujuan_at = coalesce(pasien.persetujuan_at, excluded.persetujuan_at)
      returning id`;
    const m = S.pengukuran && typeof S.pengukuran === "object" ? S.pengukuran : {};
    const [s] = await tx`
      insert into sesi (uid, pasien_id, alat_id, mulai_at, durasi_s, mode, filter, hr_mean, hr_min, hr_max, mean_rr,
                        rmssd, sdnn, jumlah_detak, tak_teratur_pct, elektroda_lepas_s, pengukuran, dx_ringkas,
                        dx_poin, skrining, saran, versi_app)
      values (${uid}, ${p.id}, ${alat.id}, ${mulai}, ${num(S.durasi_s, 0, 86400) ?? 0}, ${mode}, ${str(S.filter, 60)},
              ${num(S.hr_mean, 0, 400)}, ${num(S.hr_min, 0, 400)}, ${num(S.hr_max, 0, 400)}, ${num(S.mean_rr, 0, 10000)},
              ${num(S.rmssd, 0, 5000)}, ${num(S.sdnn, 0, 5000)}, ${num(S.jumlah_detak, 0, 1e6)},
              ${num(S.tak_teratur_pct, 0, 100)}, ${num(S.elektroda_lepas_s, 0, 86400)},
              ${tx.json(Object.fromEntries(Object.entries(m).slice(0, 40).map(([k, v]) => [String(k).slice(0, 30), num(v)])))},
              ${str(S.dx_ringkas, 80)}, ${tx.json(strList(S.dx_poin))},
              ${tx.json((Array.isArray(S.skrining) ? S.skrining : []).slice(0, 12).map((x) => ({
                judul: str(x?.judul, 80), status: str(x?.status, 120), catatan: str(x?.catatan, 300) })))},
              ${tx.json(strList(S.saran))}, ${str(meta.versi_app, 40)})
      on conflict (uid) do nothing
      returning id`;
    if (!s) {
      const [lama] = await tx`select id from sesi where uid = ${uid}`;
      return { id: lama.id, baru: false };
    }
    if (pdfBuf) {
      await tx`insert into sesi_pdf (sesi_id, nama_file, isi) values (${s.id}, ${str(meta.nama_file, 120) || "hasil_ekg.pdf"}, ${pdfBuf})`;
    }
    await tx`update alat set terakhir_unggah = now() where id = ${alat.id}`;
    return { id: s.id, baru: true };
  });
  if (hasil.baru) await logAkses(`alat:${alat.nama}`, "unggah", `sesi ${hasil.id} pasien ${kode}`, await clientIp());
  return NextResponse.json({ ok: true, sesi_id: hasil.id, baru: hasil.baru });
}
