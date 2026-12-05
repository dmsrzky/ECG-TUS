import { redirect } from "next/navigation";
import { Footer, Header } from "@/components/ui";
import { normKode, sesiLogin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const PESAN = {
  isi: ["bad", "Isi kode pasien dan PIN 6 angka dulu, ya."],
  salah: ["bad", "Kode pasien atau PIN belum cocok. Coba cek lagi di struk pemeriksaan."],
  kunci: ["bad", "Terlalu banyak percobaan. Tunggu 15 menit, atau minta petugas membuatkan PIN baru."],
  keluar: ["good", "Anda sudah keluar. Sampai jumpa!"],
};

export default async function Login({ searchParams }) {
  const q = await searchParams;
  const who = await sesiLogin();
  if (who?.r === "pasien") redirect("/riwayat");
  const kode = normKode(q?.kode);
  const msg = PESAN[q?.e];
  return (
    <>
      <Header />
      <main className="wrap">
        <div className="login">
          <div className="intro">
            <h1>Lihat hasil EKG Anda, kapan saja.</h1>
            <p className="lead" style={{ marginBottom: 0 }}>
              Semua hasil pemeriksaan jantung Anda tersimpan di sini: detak jantung, perkembangannya dari waktu ke waktu,
              dan laporan PDF yang bisa diunduh lagi.
            </p>
            <ol className="steps">
              <li><span className="n">1</span><div><b>Siapkan struk pemeriksaan</b><span>Kode pasien (mis. dimas01) dan PIN tercetak di struk pertama Anda.</span></div></li>
              <li><span className="n">2</span><div><b>Masukkan kode dan PIN</b><span>Kalau Anda scan QR di struk, kode sudah terisi otomatis.</span></div></li>
              <li><span className="n">3</span><div><b>Lihat dan unduh hasil</b><span>Hasil pemeriksaan berikutnya ikut tersimpan di akun yang sama.</span></div></li>
            </ol>
          </div>
          <form className="card" action="/api/login" method="post">
            <h2 style={{ marginBottom: 4 }}>Masuk</h2>
            <p className="muted small" style={{ margin: "0 0 20px" }}>Gunakan kode dan PIN dari struk.</p>
            {msg && <div className={`note ${msg[0]}`}>{msg[1]}</div>}
            <div className="field">
              <label htmlFor="kode">Kode pasien</label>
              <input id="kode" name="kode" className="code" placeholder="contoh: dimas01" defaultValue={kode}
                autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required />
            </div>
            <div className="field">
              <label htmlFor="pin">PIN</label>
              <input id="pin" name="pin" type="password" className="pin" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
                placeholder="••••••" autoComplete="current-password" autoFocus={!!kode} required />
            </div>
            <label className="check">
              <input type="checkbox" name="ingat" value="1" />
              <span>Ingat saya di HP ini <small>(tidak perlu login lagi selama 30 hari)</small></span>
            </label>
            <button className="btn block" type="submit">Lihat hasil saya</button>
            <p className="help">Lupa PIN atau struk hilang? Minta petugas pemeriksaan membuatkan PIN baru.</p>
          </form>
        </div>
      </main>
      <Footer />
      <p className="foot" style={{ paddingTop: 0 }}><a href="/admin">Masuk sebagai petugas</a></p>
    </>
  );
}
