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

export const NAMA = process.env.PORTAL_NAMA || "Portal Riwayat EKG";
export const INSTANSI = process.env.PORTAL_INSTANSI || "Teknik Elektro – Telkom University Surabaya";
