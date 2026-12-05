// Ikon saat portal ditambahkan ke layar utama HP ("Tambahkan ke layar utama")
export default function manifest() {
  return {
    name: "ECG TUS – Portal Riwayat EKG",
    short_name: "ECG TUS",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f4ef",
    theme_color: "#157a6e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
