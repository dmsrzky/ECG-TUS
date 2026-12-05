import { NAMA, inisial, status } from "@/lib/format";

export function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
      <rect width="34" height="34" rx="11" fill="var(--brand)" />
      <path d="M17 25.5s-8-4.6-8-10.2A4.4 4.4 0 0 1 17 13a4.4 4.4 0 0 1 8 2.3c0 5.6-8 10.2-8 10.2Z" fill="var(--brand-ink)" opacity=".95" />
      <path d="M10.5 17.6h3.2l1.4-2.6 2 4.8 1.6-3.2h4.8" fill="none" stroke="var(--brand)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const PATHS = {
  heart: "M12 20.5s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 8a4.3 4.3 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10Z",
  calendar: "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
  download: "M12 4v11m0 0-4-4m4 4 4-4M5 19h14",
  chevron: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  receipt: "M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6",
  key: "M14 10a4 4 0 1 0-3.5 4L8 16.5V19h2.5v-2H12l1.5-1.5A4 4 0 0 0 14 10Zm1-1h.01",
  chart: "M4 19h16M7 15l3-4 3 2 4-6",
  wave: "M3 12h4l2-5 3 10 2-5h7",
  doc: "M7 3h7l4 4v14H7V3Zm7 0v4h4",
};

export function Icon({ name, size = 22, stroke = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Header({ children, href = "/" }) {
  return (
    <header className="top">
      <div className="wrap">
        <a className="brand" href={href}><Logo /><span>{NAMA}</span></a>
        <div className="spacer" />
        {children}
      </div>
    </header>
  );
}

export function Me({ nama, kode, admin = false }) {
  return (
    <div className="me">
      <div className="avatar">{admin ? "DR" : inisial(nama)}</div>
      <div className="name">{admin ? "Dokter / petugas" : nama || "Pasien"}<span>{kode || ""}</span></div>
      <form action={admin ? "/api/admin/logout" : "/api/logout"} method="post">
        <button className="btn ghost sm" type="submit">Keluar</button>
      </form>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      Hasil ini berasal dari alat EKG riset mahasiswa Teknik Elektro, bukan alat medis bersertifikat.
      Jika ada keluhan pada jantung, silakan konsultasi ke dokter.
    </footer>
  );
}

export function Chip({ dx }) {
  const s = status(dx);
  return <span className={`chip ${s.tone}`}>{s.label}</span>;
}
