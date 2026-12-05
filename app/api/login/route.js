import { NextResponse } from "next/server";
import { db, logAkses } from "@/lib/db";
import { cekPin, clientIp, normKode, pasienCookie } from "@/lib/auth";

const MAKS_GAGAL = 5;
const KUNCI_MENIT = 15;
const MAKS_GAGAL_IP = 20;

function balik(req, err, kode) {
  const u = new URL("/", req.url);
  u.searchParams.set("e", err);
  if (kode) u.searchParams.set("kode", kode);
  return NextResponse.redirect(u, 303);
}

export async function POST(req) {
  const form = await req.formData();
  const kode = normKode(form.get("kode"));
  const pin = String(form.get("pin") || "").replace(/\D/g, "");
  const ingat = form.get("ingat") === "1";
  const ip = await clientIp();
  if (!kode || pin.length !== 6) return balik(req, "isi", kode);

  const sql = db();
  // Batas per perangkat: kode pasien bisa ditebak dari nama, jadi satu IP yang terlalu sering
  // salah (di akun mana pun) diblokir sementara.
  if (ip) {
    const [{ n }] = await sql`select count(*)::int as n from log_akses
                              where aksi = 'login_gagal' and ip = ${ip} and waktu > now() - interval '15 minutes'`;
    if (n >= MAKS_GAGAL_IP) return balik(req, "kunci", kode);
  }
  const [p] = await sql`select id, kode, pin_hash, gagal_login, kunci_sampai from pasien where kode = ${kode}`;
  if (!p) {
    await logAkses(`pasien:${kode}`, "login_gagal", "kode tidak dikenal", ip);
    return balik(req, "salah", kode);
  }
  if (p.kunci_sampai && new Date(p.kunci_sampai) > new Date()) return balik(req, "kunci", kode);

  if (!cekPin(pin, p.pin_hash)) {
    const gagal = p.gagal_login + 1;
    const kunci = gagal >= MAKS_GAGAL ? new Date(Date.now() + KUNCI_MENIT * 60e3) : null;
    await sql`update pasien set gagal_login = ${kunci ? 0 : gagal}, kunci_sampai = ${kunci} where id = ${p.id}`;
    await logAkses(`pasien:${kode}`, "login_gagal", null, ip);
    return balik(req, kunci ? "kunci" : "salah", kode);
  }
  await sql`update pasien set gagal_login = 0, kunci_sampai = null where id = ${p.id}`;
  await logAkses(`pasien:${kode}`, "login", null, ip);
  const c = pasienCookie(p.id, kode, ingat);
  const res = NextResponse.redirect(new URL("/riwayat", req.url), 303);
  res.cookies.set(c.name, c.value, c.options);
  return res;
}
