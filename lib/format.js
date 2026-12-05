const TZ = process.env.ZONA_WAKTU || "Asia/Jakarta";

export function tanggal(d, withTime = true) {
  const opt = { timeZone: TZ, day: "numeric", month: "short", year: "numeric" };
  if (withTime) Object.assign(opt, { hour: "2-digit", minute: "2-digit", hour12: false });
  return new Intl.DateTimeFormat("id-ID", opt).format(new Date(d)).replace(/\./g, ":");
}

export function hari(d) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "long" }).format(new Date(d));
}

export function angka(v, n = 0, unit = "") {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return "–";
  return `${Number(v).toFixed(n).replace(".", ",")}${unit ? " " + unit : ""}`;
}

export function durasi(s) {
  const t = Math.round(Number(s) || 0);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

// warna status ringkasan Diagnosis Information
export function nadaDx(s) {
  const t = (s || "").toUpperCase();
  if (t.includes("PERLU")) return "warn";
  if (t.includes("NORMAL")) return "ok";
  return "muted";
}

export const NAMA = process.env.PORTAL_NAMA || "ECG TUS – Portal Riwayat EKG";
export const INSTANSI = process.env.PORTAL_INSTANSI || "Teknik Elektro – Telkom University Surabaya";

// ---------- bahasa sehari-hari untuk pasien ----------
// Ringkasan Diagnosis Information -> label status yang mudah dipahami
export function status(dx) {
  const t = (dx || "").toUpperCase();
  if (t.includes("PERLU")) return { tone: "care", label: "Perlu dicek dokter",
    text: "Ada bagian hasil yang sebaiknya diperiksakan ke dokter. Bawa PDF hasil ini saat konsultasi." };
  if (t.includes("NORMAL")) return { tone: "good", label: "Normal",
    text: "Hasil rekaman jantung Anda dalam batas normal." };
  if (t.includes("TIDAK DAPAT")) return { tone: "neutral", label: "Tidak terbaca",
    text: "Sinyal rekaman kurang jelas sehingga hasil tidak bisa dinilai. Sebaiknya periksa ulang." };
  if (t) return { tone: "neutral", label: "Belum lengkap",
    text: "Sebagian hasil tidak bisa dinilai karena sinyal kurang jelas. Angka detak jantung tetap bisa dipakai." };
  return { tone: "neutral", label: "Belum ada penilaian", text: "" };
}

export function artiBpm(hr) {
  if (hr == null) return "";
  if (hr < 60) return "Lebih lambat dari rentang istirahat biasa (60–100 bpm). Bisa normal pada orang yang rutin berolahraga.";
  if (hr > 100) return "Lebih cepat dari rentang istirahat biasa (60–100 bpm). Bisa karena aktivitas, kopi, atau rasa cemas saat diperiksa.";
  return "Berada di rentang normal saat istirahat (60–100 bpm).";
}

export function sapaan() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "numeric", hour12: false }).format(new Date()));
  if (h < 11) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

export function tanggalPanjang(d) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(d));
}
export function jam(d) {
  return new Intl.DateTimeFormat("id-ID", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(d)).replace(".", ":");
}
export function tglKotak(d) {
  const p = new Intl.DateTimeFormat("id-ID", { timeZone: TZ, day: "numeric", month: "short" }).formatToParts(new Date(d));
  return { hari: p.find((x) => x.type === "day")?.value, bulan: p.find((x) => x.type === "month")?.value?.replace(".", "") };
}
export const inisial = (nama) => (nama || "P").trim().split(/\s+/).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
export const namaDepan = (nama) => (nama || "").trim().split(/\s+/)[0] || "";
