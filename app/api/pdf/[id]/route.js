import { db, logAkses } from "@/lib/db";
import { clientIp, sesiLogin } from "@/lib/auth";

export async function GET(req, { params }) {
  const { id } = await params;
  const who = await sesiLogin();
  if (!who) return new Response("Silakan login dulu", { status: 401 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Tidak ditemukan", { status: 404 });
  const sql = db();
  const [row] = await sql`
    select f.nama_file, f.isi, s.pasien_id from sesi_pdf f join sesi s on s.id = f.sesi_id where f.sesi_id = ${id}`;
  // pasien hanya boleh membuka miliknya sendiri
  if (!row || (who.r === "pasien" && row.pasien_id !== who.id)) return new Response("Tidak ditemukan", { status: 404 });
  await logAkses(who.r === "admin" ? "admin" : `pasien:${who.kode}`, "unduh_pdf", `sesi ${id}`, await clientIp());
  const inline = new URL(req.url).searchParams.get("lihat") === "1";
  const name = row.nama_file.replace(/[^A-Za-z0-9_.-]/g, "_");
  return new Response(row.isi, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
