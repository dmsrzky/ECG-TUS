// Untuk Raspi (kunci alat): daftar kode pasien yang sudah terpakai, supaya pasien baru tidak
// mendapat kode yang sama walaupun daftar pasien di Raspi hilang (instal ulang).
// Hanya kode (tanpa nama, usia, atau hasil pemeriksaan).
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { alatDariKunci } from "@/lib/kode";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const alat = await alatDariKunci(req);
  if (!alat) return NextResponse.json({ ok: false, error: "kunci alat salah atau dinonaktifkan" }, { status: 401 });
  const rows = await db()`select kode from pasien order by kode`;
  return NextResponse.json({ ok: true, kode: rows.map((r) => r.kode) }, { headers: { "Cache-Control": "no-store" } });
}
