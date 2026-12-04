import { redirect } from "next/navigation";
import Riwayat from "@/components/Riwayat";
import { Footer, LogoutButton, TopBar } from "@/components/ui";
import { clientIp, sesiLogin, tampilKode } from "@/lib/auth";
import { pasienById, riwayat } from "@/lib/data";
import { logAkses } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function RiwayatPage() {
  const who = await sesiLogin();
  if (who?.r !== "pasien") redirect("/");
  const p = await pasienById(who.id);
  if (!p) redirect("/api/logout");
  const sesi = await riwayat(p.id);
  await logAkses(`pasien:${p.kode}`, "lihat_riwayat", null, await clientIp());
  return (
    <>
      <TopBar href="/riwayat">
        <div className="who"><b>{p.nama || "Pasien"}</b><span>{tampilKode(p.kode)}</span></div>
        <LogoutButton />
      </TopBar>
      <main className="wrap">
        <h1>Halo, {p.nama ? p.nama.split(" ")[0] : "Pasien"}</h1>
        <p className="sub">
          {p.usia != null ? `${p.usia} tahun · ` : ""}{p.jenis_kelamin === "L" ? "Laki-laki · " : p.jenis_kelamin === "P" ? "Perempuan · " : ""}
          {sesi.length} pemeriksaan tersimpan
        </p>
        <Riwayat sesi={sesi} />
      </main>
      <Footer />
    </>
  );
}
