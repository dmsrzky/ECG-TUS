import { redirect } from "next/navigation";
import Riwayat from "@/components/Riwayat";
import { Footer, Header, Me } from "@/components/ui";
import { clientIp, sesiLogin, tampilKode } from "@/lib/auth";
import { pasienById, riwayat } from "@/lib/data";
import { logAkses } from "@/lib/db";
import { namaDepan, sapaan } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function RiwayatPage() {
  const who = await sesiLogin();
  if (who?.r !== "pasien") redirect("/");
  const p = await pasienById(who.id);
  if (!p) redirect("/api/logout");
  const sesi = await riwayat(p.id);
  await logAkses(`pasien:${p.kode}`, "lihat_riwayat", null, await clientIp());
  const nama = namaDepan(p.nama);
  return (
    <>
      <Header href="/riwayat"><Me nama={p.nama} kode={tampilKode(p.kode)} /></Header>
      <main className="wrap">
        <h1>{sapaan()}{nama ? `, ${nama}` : ""}</h1>
        <p className="lead">
          {sesi.length ? `Berikut hasil pemeriksaan jantung Anda. Sudah ${sesi.length} kali pemeriksaan tersimpan.` : "Selamat datang di riwayat pemeriksaan Anda."}
        </p>
        <Riwayat sesi={sesi} />
      </main>
      <Footer />
    </>
  );
}
