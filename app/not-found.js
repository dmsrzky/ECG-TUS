import { Footer, Header } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap"><div className="card empty"><h3>Halaman tidak ditemukan</h3><a className="btn" href="/">Kembali ke awal</a></div></main>
      <Footer />
    </>
  );
}
