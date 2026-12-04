import { LogoutButton, TopBar } from "./ui";

export default function AdminBar({ on }) {
  return (
    <TopBar href="/admin">
      <nav className="nav">
        <a className={on === "pasien" ? "on" : ""} href="/admin">Pasien</a>
        <a className={on === "alat" ? "on" : ""} href="/admin/alat">Alat</a>
      </nav>
      <LogoutButton admin />
    </TopBar>
  );
}
