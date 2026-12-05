import { db } from "./db";
import { sha256 } from "./auth";

export async function alatDariKunci(req) {
  const auth = req.headers.get("authorization") || "";
  const kunci = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!kunci) return null;
  const [alat] = await db()`select id, nama, aktif from alat where kunci_hash = ${sha256(kunci)}`;
  return alat && alat.aktif ? alat : null;
}

// "dimas01" -> nomor kosong berikutnya untuk "dimas" (minimal 2 angka)
export async function kodeKosong(sql, kode) {
  const m = /^([a-z]+?)(\d+)$/.exec(kode) || [null, kode.replace(/\d+$/, "") || "pasien", "0"];
  const dasar = m[1];
  const rows = await sql`select kode from pasien where kode ~ ${"^" + dasar + "[0-9]+$"}`;
  const dipakai = new Set(rows.map((r) => r.kode));
  for (let n = 1; n < 100000; n++) {
    const k = `${dasar}${String(n).padStart(2, "0")}`;
    if (!dipakai.has(k)) return k;
  }
  return null;
}
