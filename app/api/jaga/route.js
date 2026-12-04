// Dipanggil Vercel Cron sekali sehari (vercel.json) supaya database Supabase gratis tidak di-pause
// karena tidak ada aktivitas 7 hari (mis. saat libur semester). Tidak membaca data apa pun.
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db()`select 1`;
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ ok: false }, { status: 500 });
  }
}
