import { Header, Me } from "./ui";

export default function AdminBar({ on }) {
  return (
    <Header href="/admin">
      <nav className="tabs">
        <a className={on === "pasien" ? "on" : ""} href="/admin">Pasien</a>
        <a className={on === "alat" ? "on" : ""} href="/admin/alat">Alat</a>
      </nav>
      <Me admin />
    </Header>
  );
}
