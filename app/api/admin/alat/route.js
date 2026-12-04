import { db, logAkses } from "@/lib/db";
import { clientIp, kunciBaru, sha256 } from "@/lib/auth";
import { denganPesan, ke, wajibAdmin } from "@/lib/admin";

export async function POST(req) {
  if (!(await wajibAdmin())) return ke(req, "/admin");
  const f = await req.formData();
  const aksi = String(f.get("aksi") || "");
  const sql = db();
  const ip = await clientIp();
  if (aksi === "buat") {
    const nama = String(f.get("nama") || "").trim().slice(0, 60) || "Raspi EKG";
    const kunci = kunciBaru();
    await sql`insert into alat (nama, kunci_hash) values (${nama}, ${sha256(kunci)})`;
    await logAkses("admin", "buat_alat", nama, ip);
    return denganPesan(ke(req, "/admin/alat"), "/admin/alat", { jenis: "kunci", nama, kunci });
  }
  const id = String(f.get("id") || "");
  if (/^[0-9a-f-]{36}$/i.test(id) && (aksi === "nonaktif" || aksi === "aktif")) {
    await sql`update alat set aktif = ${aksi === "aktif"} where id = ${id}`;
    await logAkses("admin", `alat_${aksi}`, id, ip);
  }
  return ke(req, "/admin/alat");
}
