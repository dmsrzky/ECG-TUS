import { NextResponse } from "next/server";
import { sesiLogin } from "./auth";

export async function wajibAdmin() {
  const w = await sesiLogin();
  return w && w.r === "admin" ? w : null;
}

// Pesan sekali tampil (PIN baru / kunci alat baru): cookie pendek, hanya untuk halaman tujuan.
export function denganPesan(res, path, isi) {
  res.cookies.set("ekg_pesan", Buffer.from(JSON.stringify(isi)).toString("base64url"), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path, maxAge: 120,
  });
  return res;
}

export const ke = (req, path) => NextResponse.redirect(new URL(path, req.url), 303);

export async function bacaPesan() {
  const { cookies } = await import("next/headers");
  const v = (await cookies()).get("ekg_pesan")?.value;
  if (!v) return null;
  try { return JSON.parse(Buffer.from(v, "base64url").toString()); } catch { return null; }
}
