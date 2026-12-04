// Membuat kunci API untuk satu Raspi tanpa membuka halaman admin.
//   DATABASE_URL=... npm run buat-alat -- "Raspi Lab"
import crypto from "node:crypto";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) { console.error("Isi DATABASE_URL dulu"); process.exit(1); }
const nama = process.argv[2] || "Raspi EKG";
const kunci = "ekg_" + crypto.randomBytes(24).toString("base64url");
const sql = postgres(url, { prepare: false, ssl: /localhost|127\.0\.0\.1|host=/.test(url) ? false : "require" });
await sql`insert into alat (nama, kunci_hash) values (${nama}, ${crypto.createHash("sha256").update(kunci).digest("hex")})`;
await sql.end();
console.log(`Alat "${nama}" dibuat.\nKunci API (simpan, tidak bisa dilihat lagi):\n\n  ${kunci}\n\nTempel ke config.py Raspi: PORTAL_KEY = "${kunci}"`);
