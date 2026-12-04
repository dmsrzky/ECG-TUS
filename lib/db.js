import postgres from "postgres";

// Satu koneksi per instance server. prepare:false wajib untuk "Transaction pooler" Supabase.
const globalForDb = globalThis;

export function db() {
  if (!globalForDb.__ekgSql) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL belum diisi (lihat .env.example)");
    const local = /@(localhost|127\.0\.0\.1)|host=\/|\?host=/.test(url);
    globalForDb.__ekgSql = postgres(url, {
      prepare: false,
      max: 3,
      idle_timeout: 20,
      ssl: local ? false : "require",
    });
  }
  return globalForDb.__ekgSql;
}

export async function logAkses(pelaku, aksi, target, ip) {
  try {
    await db()`insert into log_akses (pelaku, aksi, target, ip) values (${pelaku}, ${aksi}, ${target ?? null}, ${ip ?? null})`;
  } catch {
    /* log tidak boleh menggagalkan permintaan */
  }
}
