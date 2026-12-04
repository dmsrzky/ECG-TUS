import crypto from "node:crypto";
import { cookies, headers } from "next/headers";

const COOKIE = "ekg_sesi";
const PASIEN_JAM = 2;        // login pasien berlaku 2 jam
const ADMIN_JAM = 8;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET belum diisi / terlalu pendek");
  return s;
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${mac}`;
}

function unsign(token) {
  if (!token || !token.includes(".")) return null;
  const [body, mac] = token.split(".");
  const good = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(mac), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > Date.now() ? p : null;
  } catch {
    return null;
  }
}

export function cookieFor(payload, jam) {
  return {
    name: COOKIE,
    value: sign({ ...payload, exp: Date.now() + jam * 3600e3 }),
    options: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: jam * 3600 },
  };
}
export const pasienCookie = (id, kode) => cookieFor({ r: "pasien", id, kode }, PASIEN_JAM);
export const adminCookie = () => cookieFor({ r: "admin" }, ADMIN_JAM);
export const COOKIE_NAME = COOKIE;

export async function sesiLogin() {
  const c = await cookies();
  return unsign(c.get(COOKIE)?.value);
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || null;
}

// ---------- PIN: scrypt, format sama dengan yang dibuat Raspi (Python hashlib.scrypt) ----------
// scrypt$N$r$p$salt_b64$hash_b64
export function hashPin(pin) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(pin, salt, 32, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64")}$${h.toString("base64")}`;
}

export function cekPin(pin, stored) {
  const parts = (stored || "").split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, N, r, p, saltB64, hashB64] = parts;
  const want = Buffer.from(hashB64, "base64");
  const got = crypto.scryptSync(String(pin), Buffer.from(saltB64, "base64"), want.length,
    { N: +N, r: +r, p: +p, maxmem: 64 * 1024 * 1024 });
  return crypto.timingSafeEqual(want, got);
}

export function pinBaru() {
  return String(crypto.randomInt(0, 1e6)).padStart(6, "0");
}

export function kunciBaru() {
  return "ekg_" + crypto.randomBytes(24).toString("base64url");
}

export function sha256(s) {
  return crypto.createHash("sha256").update(s).digest("hex");
}

export function samaAman(a, b) {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

// Kode pasien = 6 karakter (tanpa huruf/angka yang mirip: I, L, O, 0, 1). Di struk ditulis "EKG-XXXXXX".
export const normKode = (s) => {
  const k = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return (k.length === 9 && k.startsWith("EKG") ? k.slice(3) : k).slice(0, 12);
};
export const tampilKode = (k) => `EKG-${normKode(k)}`;
