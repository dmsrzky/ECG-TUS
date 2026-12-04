import { Footer, TopBar } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <TopBar />
      <main className="wrap"><div className="card empty">Halaman tidak ditemukan. <a href="/">Kembali</a></div></main>
      <Footer />
    </>
  );
}
