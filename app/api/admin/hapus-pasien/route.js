import { db, logAkses } from "@/lib/db";
import { clientIp, normKode } from "@/lib/auth";
import { ke, wajibAdmin } from "@/lib/admin";

// Hak pasien menghapus datanya (UU PDP). Wajib mengetik ulang kode pasien sebagai konfirmasi.
export async function POST(req) {
  if (!(await wajibAdmin())) return ke(req, "/admin");
  const f = await req.formData();
  const id = String(f.get("id") || "");
  const sql = db();
  const [p] = /^[0-9a-f-]{36}$/i.test(id) ? await sql`select kode from pasien where id = ${id}` : [];
  if (!p) return ke(req, "/admin");
  if (normKode(f.get("konfirmasi")) !== p.kode) return ke(req, `/admin/pasien/${id}?e=konfirmasi`);
  await sql`delete from pasien where id = ${id}`;              // sesi + PDF ikut terhapus (cascade)
  await logAkses("admin", "hapus_pasien", `pasien ${p.kode}`, await clientIp());
  return ke(req, "/admin?ok=hapus");
}
