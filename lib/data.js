import { db } from "./db";

const SESI_KOLOM = db => db`
  s.id, s.mulai_at, s.durasi_s, s.mode, s.filter, s.hr_mean, s.hr_min, s.hr_max, s.mean_rr,
  s.rmssd, s.sdnn, s.jumlah_detak, s.tak_teratur_pct, s.elektroda_lepas_s, s.pengukuran,
  s.dx_ringkas, s.dx_poin, s.skrining, s.saran, s.pasien_id, a.nama as alat,
  exists(select 1 from sesi_pdf f where f.sesi_id = s.id) as ada_pdf`;

export async function pasienById(id) {
  const sql = db();
  const [p] = await sql`select id, kode, nama, usia, jenis_kelamin, dibuat_at, persetujuan_at from pasien where id = ${id}`;
  return p || null;
}

export async function riwayat(pasienId) {
  const sql = db();
  return sql`select ${SESI_KOLOM(sql)} from sesi s left join alat a on a.id = s.alat_id
             where s.pasien_id = ${pasienId} order by s.mulai_at desc`;
}

export async function sesiById(id) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const sql = db();
  const [s] = await sql`select ${SESI_KOLOM(sql)} from sesi s left join alat a on a.id = s.alat_id where s.id = ${id}`;
  return s || null;
}

export async function grafikBySesi(id) {
  const [g] = await db()`select data from sesi_grafik where sesi_id = ${id}`;
  return g?.data || null;
}
