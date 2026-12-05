import { redirect } from "next/navigation";
import AdminBar from "@/components/AdminBar";
import { Footer } from "@/components/ui";
import { bacaPesan } from "@/lib/admin";
import { sesiLogin } from "@/lib/auth";
import { db } from "@/lib/db";
import { tanggal } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Alat() {
  const who = await sesiLogin();
  if (who?.r !== "admin") redirect("/admin");
  const alat = await db()`select a.id, a.nama, a.aktif, a.terakhir_unggah, a.dibuat_at,
                          (select count(*) from sesi s where s.alat_id = a.id)::int as n
                          from alat a order by a.dibuat_at`;
  const pesan = await bacaPesan();
  const baru = pesan?.jenis === "kunci" ? pesan : null;
  return (
    <>
      <AdminBar on="alat" />
      <main className="wrap stack">
        <div>
          <h1>Alat EKG</h1>
          <p className="lead" style={{ margin: 0 }}>Tiap Raspi memakai kunci sendiri. Kunci hanya bisa mengirim hasil dan melihat daftar kode yang terpakai, tidak bisa membaca data pasien.</p>
        </div>
        {baru && (
          <div className="card">
            <div className="note good">Alat &quot;{baru.nama}&quot; dibuat. Salin kunci ini sekarang; kunci tidak bisa dilihat lagi.</div>
            <div className="secret">{baru.kunci}</div>
            <p className="muted small" style={{ margin: 0 }}>Tempel ke <code>config.py</code> di Raspi: <code>PORTAL_KEY = &quot;{baru.kunci}&quot;</code></p>
          </div>
        )}
        <section className="card">
          <div className="scroll">
            <table className="t num">
              <thead><tr><th>Nama</th><th>Status</th><th>Unggahan</th><th>Terakhir mengunggah</th><th></th></tr></thead>
              <tbody>
                {alat.length === 0 && <tr><td colSpan={5} className="empty">Belum ada alat.</td></tr>}
                {alat.map((a) => (
                  <tr key={a.id}>
                    <td><b>{a.nama}</b></td>
                    <td><span className={`chip ${a.aktif ? "good" : "neutral"}`}>{a.aktif ? "aktif" : "nonaktif"}</span></td>
                    <td>{a.n}</td>
                    <td>{a.terakhir_unggah ? tanggal(a.terakhir_unggah) : "–"}</td>
                    <td>
                      <form action="/api/admin/alat" method="post">
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="aksi" value={a.aktif ? "nonaktif" : "aktif"} />
                        <button className="btn ghost sm" type="submit">{a.aktif ? "Nonaktifkan" : "Aktifkan"}</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <form className="card" action="/api/admin/alat" method="post">
          <h2>Tambah alat</h2>
          <input type="hidden" name="aksi" value="buat" />
          <div className="toolbar">
            <input name="nama" placeholder="mis. Raspi Lab Elektro" style={{ flex: 1, minWidth: 220 }} required />
            <button className="btn" type="submit">Buat kunci</button>
          </div>
        </form>
      </main>
      <Footer />
    </>
  );
}
