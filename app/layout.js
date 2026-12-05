import "./globals.css";
import { NAMA } from "@/lib/format";

export const metadata = {
  title: NAMA,
  description: "Riwayat hasil pemeriksaan EKG pasien",
  robots: { index: false, follow: false },
  applicationName: "ECG TUS",
  appleWebApp: { title: "ECG TUS", capable: true, statusBarStyle: "default" },
};
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#157a6e" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
