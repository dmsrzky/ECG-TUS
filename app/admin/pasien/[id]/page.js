import { notFound, redirect } from "next/navigation";
import AdminBar from "@/components/AdminBar";
import Riwayat from "@/components/Riwayat";
import { Footer, Icon } from "@/components/ui";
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
      <main className="wrap">
        <a className="back" href="/admin"><Icon name="back" size={16} />Semua pasien</a>
        <h1>{p.nama || "Tanpa nama"}</h1>
        <p className="lead">
          {tampilKode(p.kode)} · {p.usia != null ? `${p.usia} tahun · ` : ""}{p.jenis_kelamin === "L" ? "laki-laki · " : p.jenis_kelamin === "P" ? "perempuan · " : ""}
          terdaftar {tanggal(p.dibuat_at, false)}
        </p>
        {pinBaru && (
          <div className="card" style={{ marginBottom: 18 }}>
            <div className="note good">PIN baru sudah dibuat. Berikan ke pasien sekarang; PIN ini tidak bisa dilihat lagi.</div>
            <div className="grid2">
              <div><div className="muted small">Kode pasien</div><div className="secret">{tampilKode(p.kode)}</div></div>
              <div><div className="muted small">PIN baru</div><div className="secret">{pinBaru}</div></div>
            </div>
          </div>
        )}
        <Riwayat sesi={sesi} admin />
        <div className="grid2 section">
          <form className="card" action="/api/admin/reset-pin" method="post">
            <h2>Buat PIN baru</h2>
            <p className="muted small">Untuk pasien yang lupa PIN atau kehilangan struk. PIN lama langsung tidak berlaku.</p>
            <input type="hidden" name="id" value={p.id} />
            <button className="btn" type="submit">Buat PIN baru</button>
          </form>
          <form className="card" action="/api/admin/hapus-pasien" method="post">
            <h2>Hapus data pasien</h2>
            <p className="muted small">Menghapus pasien beserta semua pemeriksaan dan PDF-nya secara permanen, atas permintaan pasien.
              Persetujuan data: {p.persetujuan_at ? tanggal(p.persetujuan_at) : "tidak tercatat"}.</p>
            {q?.e === "konfirmasi" && <div className="note bad">Kode konfirmasi tidak cocok.</div>}
            <input type="hidden" name="id" value={p.id} />
            <input name="konfirmasi" className="code" placeholder={`ketik ${tampilKode(p.kode)}`} required />
            <button className="btn danger" style={{ marginTop: 12 }} type="submit">Hapus permanen</button>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
