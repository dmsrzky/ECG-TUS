import "./globals.css";
import { NAMA } from "@/lib/format";

export const metadata = {
  title: NAMA,
  description: "Riwayat hasil pemeriksaan EKG pasien",
  robots: { index: false, follow: false },
  icons: { icon: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#0e7a5f"/><path d="M4 17h6l2-5 3 11 3-15 2.5 9H28" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>') },
};
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#0e7a5f" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
