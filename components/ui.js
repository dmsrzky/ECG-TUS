import { inisial, status } from "@/lib/format";

// Logo ECG TUS: struk berdetak (hasil keluar di struk, lalu tersimpan di portal)
export function Logo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="logo-mark">
      <rect width="48" height="48" rx="13" fill="#157a6e" />
      <path d="M14 8h20v31l-3.3-2.2-3.4 2.2-3.3-2.2-3.4 2.2-3.3-2.2L14 39V8Z" fill="#fff" />
      <path d="M15.5 21h4l1.6-3.4 2.2 8 2.4-11 2 6.4h4.8" fill="none" stroke="#e2574c" strokeWidth="2.4"
        strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18 30h12" stroke="#cfe6e1" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Brand({ href = "/" }) {
  return (
    <a className="brand" href={href} aria-label="ECG TUS – Portal Riwayat EKG">
      <Logo />
      <span className="wordmark">
        <b>ECG <em>TUS</em></b>
        <small>Portal Riwayat EKG</small>
      </span>
    </a>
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
        <Brand href={href} />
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
