import { INSTANSI, NAMA, nadaDx } from "@/lib/format";

export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <path d="M4 17h6l2-5 3 11 3-15 2.5 9H28" fill="none" stroke="var(--accent-ink)" strokeWidth="2.4"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TopBar({ children, href = "/" }) {
  return (
    <header className="top">
      <div className="wrap">
        <a className="brand" href={href}>
          <Logo />
          <span>{NAMA}<small>{INSTANSI}</small></span>
        </a>
        <div className="spacer" />
        {children}
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot wrap">
      Hasil dari alat EKG riset (ESP32 + ADS1293), bukan perangkat medis bersertifikat dan bukan diagnosis.
      Untuk keluhan jantung, konsultasikan ke dokter.
    </footer>
  );
}

export function DxBadge({ text }) {
  if (!text) return <span className="badge muted">–</span>;
  return <span className={`badge ${nadaDx(text)}`}>{text}</span>;
}

export function LogoutButton({ admin = false }) {
  return (
    <form action={admin ? "/api/admin/logout" : "/api/logout"} method="post">
      <button className="btn ghost small" type="submit">Keluar</button>
    </form>
  );
}
