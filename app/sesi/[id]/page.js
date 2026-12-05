import { notFound, redirect } from "next/navigation";
import SesiDetail from "@/components/SesiDetail";
import { Footer, Header, Me } from "@/components/ui";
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
      <Header href={admin ? "/admin" : "/riwayat"}><Me nama={p?.nama} kode={p ? tampilKode(p.kode) : ""} admin={admin} /></Header>
      <main className="wrap">
        <SesiDetail s={s} back={admin ? `/admin/pasien/${s.pasien_id}` : "/riwayat"} />
      </main>
      <Footer />
    </>
  );
}
