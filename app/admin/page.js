import AdminBar from "@/components/AdminBar";
import { DxBadge, Footer, Logo, TopBar } from "@/components/ui";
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
      <TopBar />
      <main className="wrap">
        <div className="login">
          <div className="hero"><Logo size={52} /><h1>Halaman dokter / petugas</h1>
            <p className="sub" style={{ margin: 0 }}>Melihat seluruh pasien, mereset PIN, dan mengelola alat.</p></div>
          <form className="card" action="/api/admin/login" method="post">
            {e && <div className="alert bad">{ERR[e] || "Gagal masuk."}</div>}
            <label className="f" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" autoFocus required />
            <button className="btn block" type="submit">Masuk</button>
          </form>
          <p className="hint" style={{ textAlign: "center" }}><a href="/">Halaman pasien</a></p>
        </div>
      </main>
      <Footer />
    </>
  );
}

const AKSI = {
  login: "masuk", login_gagal: "gagal masuk", lihat_riwayat: "melihat riwayat", unduh_pdf: "membuka PDF",
  unggah: "mengunggah hasil", reset_pin: "mereset PIN", hapus_pasien: "menghapus pasien", buat_alat: "menambah alat",
  alat_aktif: "mengaktifkan alat", alat_nonaktif: "menonaktifkan alat",
};

export default async function Admin({ searchParams }) {
  const q = await searchParams;
  const who = await sesiLogin();
  if (who?.r !== "admin") return <LoginAdmin e={q?.e} />;
  const sql = db();
  const cari = String(q?.q || "").trim().slice(0, 40);
  const like = `%${cari.replace(/^EKG-?/i, "")}%`;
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
      <main className="wrap stack">
        {q?.ok === "hapus" && <div className="alert ok">Data pasien sudah dihapus permanen.</div>}
        <div className="kpis">
          <div className="card"><div className="label">Pasien</div><div className="v num">{k.pasien}</div></div>
          <div className="card"><div className="label">Pemeriksaan</div><div className="v num">{k.sesi}</div></div>
          <div className="card"><div className="label">Unggahan terakhir</div>
            <div style={{ fontWeight: 700, marginTop: 8 }}>{k.terakhir ? tanggal(k.terakhir) : "–"}</div></div>
        </div>
        <section className="card">
          <div className="toolbar" style={{ marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>Daftar pasien</h2>
            <form action="/admin" method="get">
              <input type="search" name="q" placeholder="Cari nama atau kode" defaultValue={cari} />
              <button className="btn small" type="submit">Cari</button>
            </form>
          </div>
          {pasien.length === 0 ? <p className="empty">{cari ? "Tidak ada yang cocok." : "Belum ada pasien. Data masuk otomatis dari alat."}</p> : (
            <div className="scroll">
              <table className="t num">
                <thead><tr><th>Kode</th><th>Nama</th><th>Usia</th><th>Periksa</th><th>Terakhir</th><th>HR</th><th>Diagnosis Information</th></tr></thead>
                <tbody>
                  {pasien.map((p) => (
                    <tr key={p.id}>
                      <td><a href={`/admin/pasien/${p.id}`}><b>{tampilKode(p.kode)}</b></a></td>
                      <td>{p.nama || "–"}</td>
                      <td>{p.usia ?? "–"}{p.jenis_kelamin ? ` ${p.jenis_kelamin}` : ""}</td>
                      <td>{p.n}×</td>
                      <td>{p.terakhir ? tanggal(p.terakhir) : "–"}</td>
                      <td>{p.hr != null ? Math.round(p.hr) : "–"}</td>
                      <td><DxBadge text={p.dx} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section className="card">
          <h2>Jejak akses terbaru</h2>
          <p className="sub" style={{ marginTop: -6 }}>Setiap login, pembukaan data, dan unggahan dicatat (perlindungan data pribadi).</p>
          <div className="scroll">
            <table className="t">
              <tbody>
                {log.map((l, i) => (
                  <tr key={i}><td style={{ whiteSpace: "nowrap" }}>{tanggal(l.waktu)}</td><td><b>{l.pelaku}</b> {AKSI[l.aksi] || l.aksi}</td>
                    <td className="note" style={{ marginTop: 0 }}>{l.target || ""}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
