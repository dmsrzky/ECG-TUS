import { notFound, redirect } from "next/navigation";
import AdminBar from "@/components/AdminBar";
import Riwayat from "@/components/Riwayat";
import { Footer } from "@/components/ui";
import { bacaPesan } from "@/lib/admin";
import { sesiLogin, tampilKode } from "@/lib/auth";
import { pasienById, riwayat } from "@/lib/data";
import { tanggal } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminPasien({ params, searchParams }) {
  const { id } = await params;
  const q = await searchParams;
  const who = await sesiLogin();
  if (who?.r !== "admin") redirect("/admin");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const p = await pasienById(id);
  if (!p) notFound();
  const sesi = await riwayat(p.id);
  const pesan = await bacaPesan();
  const pinBaru = pesan?.jenis === "pin" && pesan.kode === p.kode ? pesan.pin : null;
  return (
    <>
      <AdminBar on="pasien" />
      <main className="wrap stack">
        <div>
          <a href="/admin">‹ Semua pasien</a>
          <h1 style={{ marginTop: 10 }}>{p.nama || "Tanpa nama"} <span className="badge muted">{tampilKode(p.kode)}</span></h1>
          <p className="sub">
            {p.usia != null ? `${p.usia} tahun · ` : ""}{p.jenis_kelamin === "L" ? "Laki-laki · " : p.jenis_kelamin === "P" ? "Perempuan · " : ""}
            terdaftar {tanggal(p.dibuat_at, false)} · persetujuan data {p.persetujuan_at ? tanggal(p.persetujuan_at) : "tidak tercatat"}
          </p>
        </div>
        {pinBaru && (
          <div className="card">
            <div className="alert ok">PIN baru dibuat. Berikan ke pasien sekarang; PIN tidak bisa dilihat lagi.</div>
            <div>Kode pasien</div><div className="secret">{tampilKode(p.kode)}</div>
            <div>PIN baru</div><div className="secret">{pinBaru}</div>
          </div>
        )}
        <Riwayat sesi={sesi} />
        <div className="grid2">
          <form className="card" action="/api/admin/reset-pin" method="post">
            <h2>Reset PIN</h2>
            <p className="sub">Untuk pasien yang lupa PIN atau kehilangan struk. PIN lama langsung tidak berlaku.</p>
            <input type="hidden" name="id" value={p.id} />
            <button className="btn" type="submit">Buat PIN baru</button>
          </form>
          <form className="card" action="/api/admin/hapus-pasien" method="post">
            <h2>Hapus data pasien</h2>
            <p className="sub">Menghapus pasien beserta semua pemeriksaan dan PDF-nya secara permanen (atas permintaan pasien).</p>
            {q?.e === "konfirmasi" && <div className="alert bad">Kode konfirmasi tidak cocok.</div>}
            <input type="hidden" name="id" value={p.id} />
            <input name="konfirmasi" className="code" placeholder={`ketik ${tampilKode(p.kode)}`} required />
            <button className="btn danger" style={{ marginTop: 10 }} type="submit">Hapus permanen</button>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
