import { notFound, redirect } from "next/navigation";
import SesiDetail from "@/components/SesiDetail";
import { Footer, LogoutButton, TopBar } from "@/components/ui";
import { sesiLogin, tampilKode } from "@/lib/auth";
import { pasienById, sesiById } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function SesiPage({ params }) {
  const { id } = await params;
  const who = await sesiLogin();
  if (!who) redirect("/");
  const s = await sesiById(id);
  if (!s || (who.r === "pasien" && s.pasien_id !== who.id)) notFound();
  const admin = who.r === "admin";
  const p = await pasienById(s.pasien_id);
  return (
    <>
      <TopBar href={admin ? "/admin" : "/riwayat"}>
        <div className="who"><b>{p?.nama || "Pasien"}</b><span>{p ? tampilKode(p.kode) : ""}</span></div>
        <LogoutButton admin={admin} />
      </TopBar>
      <main className="wrap">
        <SesiDetail s={s} back={admin ? `/admin/pasien/${s.pasien_id}` : "/riwayat"} />
      </main>
      <Footer />
    </>
  );
}
