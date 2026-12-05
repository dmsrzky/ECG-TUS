import AdminBar from "@/components/AdminBar";
import { Chip, Footer, Header } from "@/components/ui";
import { sesiLogin, tampilKode } from "@/lib/auth";
import { db } from "@/lib/db";
import { tanggal } from "@/lib/format";

export const dynamic = "force-dynamic";

const ERR = {
  salah: "Password salah.",
  kunci: "Terlalu banyak percobaan. Coba lagi 15 menit lagi.",
  belum: "ADMIN_PASSWORD belum diisi di server (minimal 10 karakter).",
};

function LoginAdmin({ e }) {
  return (
    <>
      <Header />
      <main className="wrap">
        <div style={{ maxWidth: 420, margin: "24px auto 0" }}>
          <form className="card" action="/api/admin/login" method="post">
            <h2 style={{ marginBottom: 4 }}>Masuk sebagai petugas</h2>
            <p className="muted small" style={{ margin: "0 0 20px" }}>Untuk dokter dan petugas pemeriksaan: melihat semua pasien, membuat PIN baru, dan mengelola alat.</p>
            {e && <div className="note bad">{ERR[e] || "Gagal masuk."}</div>}
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" autoComplete="current-password" autoFocus required />
            </div>
            <button className="btn block" type="submit">Masuk</button>
            <p className="help" style={{ textAlign: "center", marginTop: 16 }}><a href="/">Kembali ke halaman pasien</a></p>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}

const AKSI = {
  login: "masuk", login_gagal: "gagal masuk", lihat_riwayat: "melihat riwayat", unduh_pdf: "membuka PDF",
  unggah: "mengunggah hasil", reset_pin: "membuat PIN baru", hapus_pasien: "menghapus pasien", buat_alat: "menambah alat",
  alat_aktif: "mengaktifkan alat", alat_nonaktif: "menonaktifkan alat",
};

export default async function Admin({ searchParams }) {
  const q = await searchParams;
  const who = await sesiLogin();
  if (who?.r !== "admin") return <LoginAdmin e={q?.e} />;
  const sql = db();
  const cari = String(q?.q || "").trim().slice(0, 40);
  const like = `%${cari.replace(/^EKG-?/i, "").toLowerCase()}%`;
  const [[k], pasien, log] = await Promise.all([
    sql`select (select count(*) from pasien)::int as pasien, (select count(*) from sesi)::int as sesi,
               (select max(diunggah_at) from sesi) as terakhir`,
    sql`select p.id, p.kode, p.nama, p.usia, p.jenis_kelamin, count(s.id)::int as n,
               max(s.mulai_at) as terakhir,
               (select dx_ringkas from sesi x where x.pasien_id = p.id order by x.mulai_at desc limit 1) as dx,
               (select hr_mean from sesi x where x.pasien_id = p.id order by x.mulai_at desc limit 1) as hr
        from pasien p left join sesi s on s.pasien_id = p.id
        where ${cari ? sql`(p.nama ilike ${like} or p.kode ilike ${like})` : sql`true`}
        group by p.id order by max(s.mulai_at) desc nulls last limit 200`,
    sql`select waktu, pelaku, aksi, target from log_akses order by waktu desc limit 12`,
  ]);
  return (
    <>
      <AdminBar on="pasien" />
      <main className="wrap">
        <h1>Data pasien</h1>
        <p className="lead">Semua hasil yang dikirim alat EKG.</p>
        {q?.ok === "hapus" && <div className="note good">Data pasien sudah dihapus permanen.</div>}
        <div className="stats3">
          <div className="card"><div className="v num">{k.pasien}</div><div className="k">Pasien</div></div>
          <div className="card"><div className="v num">{k.sesi}</div><div className="k">Pemeriksaan</div></div>
          <div className="card"><div className="v" style={{ fontSize: 18, paddingTop: 8 }}>{k.terakhir ? tanggal(k.terakhir) : "–"}</div><div className="k">Unggahan terakhir</div></div>
        </div>
        <section className="card section">
          <div className="toolbar" style={{ marginBottom: 8 }}>
            <h2 style={{ margin: 0 }}>Daftar pasien</h2>
            <form action="/admin" method="get">
              <input type="search" name="q" placeholder="Cari nama atau kode" defaultValue={cari} />
              <button className="btn sm" type="submit">Cari</button>
            </form>
          </div>
          {pasien.length === 0 ? <p className="empty">{cari ? "Tidak ada yang cocok." : "Belum ada pasien. Data masuk otomatis dari alat."}</p> : (
            <div className="scroll">
              <table className="t num">
                <thead><tr><th>Nama</th><th>Kode</th><th>Usia</th><th>Periksa</th><th>Terakhir</th><th>HR</th><th>Status</th></tr></thead>
                <tbody>
                  {pasien.map((p) => (
                    <tr key={p.id}>
                      <td><a href={`/admin/pasien/${p.id}`}><b>{p.nama || "Tanpa nama"}</b></a></td>
                      <td>{tampilKode(p.kode)}</td>
                      <td>{p.usia ?? "–"}{p.jenis_kelamin ? ` ${p.jenis_kelamin}` : ""}</td>
                      <td>{p.n}×</td>
                      <td style={{ whiteSpace: "nowrap" }}>{p.terakhir ? tanggal(p.terakhir) : "–"}</td>
                      <td>{p.hr != null ? Math.round(p.hr) : "–"}</td>
                      <td><Chip dx={p.dx} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="card section">
          <h2 style={{ marginBottom: 4 }}>Jejak akses</h2>
          <p className="muted small" style={{ margin: "0 0 12px" }}>Setiap login, pembukaan data, dan unggahan dicatat untuk perlindungan data pribadi.</p>
          <ul className="log">
            {log.map((l, i) => (
              <li key={i}><span className="muted">{tanggal(l.waktu)}</span>
                <span><b>{l.pelaku}</b> {AKSI[l.aksi] || l.aksi}{l.target ? <span className="muted"> · {l.target}</span> : null}</span></li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
