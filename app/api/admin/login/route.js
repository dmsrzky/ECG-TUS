import { NextResponse } from "next/server";
import { adminCookie, clientIp, samaAman } from "@/lib/auth";
import { logAkses } from "@/lib/db";

const gagal = new Map();               // pelambat sederhana per IP (per instance server)

export async function POST(req) {
  const ip = (await clientIp()) || "?";
  const g = gagal.get(ip) || { n: 0, t: 0 };
  if (g.n >= 5 && Date.now() - g.t < 15 * 60e3) return NextResponse.redirect(new URL("/admin?e=kunci", req.url), 303);
  const form = await req.formData();
  const pass = String(form.get("password") || "");
  const real = process.env.ADMIN_PASSWORD || "";
  if (real.length < 10 || !samaAman(pass, real)) {
    gagal.set(ip, { n: g.n + 1, t: Date.now() });
    await logAkses("admin", "login_gagal", null, ip);
    return NextResponse.redirect(new URL(real.length < 10 ? "/admin?e=belum" : "/admin?e=salah", req.url), 303);
  }
  gagal.delete(ip);
  await logAkses("admin", "login", null, ip);
  const c = adminCookie();
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(c.name, c.value, c.options);
  return res;
}
