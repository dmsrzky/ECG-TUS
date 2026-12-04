import { redirect } from "next/navigation";
import { Footer, Logo, TopBar } from "@/components/ui";
import { normKode, sesiLogin } from "@/lib/auth";
import { NAMA } from "@/lib/format";

export const dynamic = "force-dynamic";

const PESAN = {
  isi: "Isi kode pasien dan PIN 6 angka.",
  salah: "Kode pasien atau PIN salah. Periksa lagi di struk pemeriksaan.",
  kunci: "Terlalu banyak percobaan salah. Coba lagi 15 menit lagi, atau minta petugas mereset PIN.",
  keluar: "Anda sudah keluar.",
};

export default async function Login({ searchParams }) {
  const q = await searchParams;
  const who = await sesiLogin();
  if (who?.r === "pasien") redirect("/riwayat");
  const kode = normKode(q?.kode);
  return (
    <>
      <TopBar />
      <main className="wrap">
        <div className="login">
          <div className="hero">
            <Logo size={52} />
            <h1>{NAMA}</h1>
            <p className="sub" style={{ margin: 0 }}>Lihat hasil pemeriksaan EKG Anda, kapan saja.</p>
          </div>
          <form className="card" action="/api/login" method="post">
            {q?.e && <div className={`alert ${q.e === "keluar" ? "ok" : "bad"}`}>{PESAN[q.e] || "Gagal masuk."}</div>}
            <label className="f" htmlFor="kode">Kode pasien</label>
            <input id="kode" name="kode" className="code" placeholder="EKG-XXXXXX" defaultValue={kode ? `EKG-${kode}` : ""}
              autoComplete="username" autoCapitalize="characters" required />
            <label className="f" htmlFor="pin">PIN (6 angka)</label>
            <input id="pin" name="pin" type="password" className="pin" inputMode="numeric" pattern="[0-9]{6}" maxLength={6}
              autoComplete="current-password" autoFocus={!!kode} required />
            <button className="btn block" type="submit">Masuk</button>
            <p className="hint">Kode pasien dan PIN tercetak di struk pemeriksaan pertama Anda. Lupa PIN? Minta petugas
              pemeriksaan untuk meresetnya.</p>
          </form>
          <p className="hint" style={{ textAlign: "center" }}><a href="/admin">Halaman dokter / petugas</a></p>
        </div>
      </main>
      <Footer />
    </>
  );
}
