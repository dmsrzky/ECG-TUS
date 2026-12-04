import { NextResponse } from "next/server";
import { COOKIE_NAME } from "@/lib/auth";

function keluar(req) {
  const res = NextResponse.redirect(new URL("/?e=keluar", req.url), 303);
  res.cookies.delete(COOKIE_NAME);
  return res;
}
export const POST = keluar;
export const GET = keluar;          // dipakai juga kalau data pasien sudah dihapus
