import { db, logAkses } from "@/lib/db";
import { clientIp, hashPin, pinBaru } from "@/lib/auth";
import { denganPesan, ke, wajibAdmin } from "@/lib/admin";

export async function POST(req) {
  if (!(await wajibAdmin())) return ke(req, "/admin");
  const id = String((await req.formData()).get("id") || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return ke(req, "/admin");
  const pin = pinBaru();
  const sql = db();
  const [p] = await sql`update pasien set pin_hash = ${hashPin(pin)}, gagal_login = 0, kunci_sampai = null
                        where id = ${id} returning kode`;
  if (!p) return ke(req, "/admin");
  await logAkses("admin", "reset_pin", `pasien ${p.kode}`, await clientIp());
  const path = `/admin/pasien/${id}`;
  return denganPesan(ke(req, path), path, { jenis: "pin", kode: p.kode, pin });
}
