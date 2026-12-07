# Portal Riwayat EKG

Website tempat pasien melihat **riwayat pemeriksaan EKG**-nya sendiri: hasil terakhir, grafik tren
detak jantung dan HRV, detail tiap pemeriksaan (angka yang sama dengan PDF, termasuk
Diagnosis Information), dan unduh ulang PDF kapan saja.

```
 Raspi (alat EKG) ──unggah otomatis──►  Portal (Vercel)  ──►  Database (Supabase Postgres)
  kode + PIN di struk                    /          login pasien (kode + PIN)
  antrean kalau offline                  /riwayat   hasil terakhir, tren, daftar
                                         /sesi/:id  detail + PDF
                                         /admin     dokter/petugas: semua pasien, reset PIN, alat
```

Gratis: Supabase Free + Vercel Hobby. Tidak perlu server sendiri; Raspi boleh dimatikan, portal
tetap bisa dibuka pasien.

## Keamanan dan data pribadi (UU PDP)

- Pasien hanya bisa melihat datanya sendiri. Dicek di server untuk setiap halaman dan PDF.
- PIN tidak pernah disimpan: hanya hash scrypt. 5x PIN salah = dikunci 15 menit.
- Raspi memakai **kunci alat** yang hanya bisa *mengunggah*, tidak bisa membaca data.
- Database tidak bisa dibaca lewat kunci publik Supabase (RLS aktif tanpa policy).
- Ada persetujuan pasien (dicentang di alat) dan waktu persetujuannya disimpan.
- Semua login, pembukaan data, dan unggahan dicatat di **jejak akses** (terlihat di /admin).
- Admin bisa menghapus pasien beserta semua datanya (hak penghapusan data).
- Data yang disimpan seperlunya: nama, usia, jenis kelamin, hasil EKG. Tanpa NIK, alamat, atau no. HP.

## Pemasangan (sekali, ±20 menit)

### 1. Database: Supabase
1. Buat akun di https://supabase.com → **New project**. Region: **Southeast Asia (Singapore)**.
   Catat **database password**.
2. Buka **SQL Editor** → **New query** → tempel seluruh isi `db/schema.sql` → **Run**.
3. Klik **Connect** (atas halaman project) → tab **Connection string** → pilih
   **Transaction pooler** (port **6543**). Salin URI-nya, ganti `[YOUR-PASSWORD]` dengan password tadi.
   Ini nilai `DATABASE_URL`.

### 2. Website: Vercel
1. Upload folder ini ke repo GitHub (private boleh).
2. Di https://vercel.com → **Add New → Project** → pilih repo itu → framework otomatis **Next.js**.
3. Sebelum Deploy, buka **Environment Variables** dan isi (contoh di `.env.example`):

   | Nama | Isi |
   |---|---|
   | `DATABASE_URL` | URI Transaction pooler dari langkah 1.3 |
   | `SESSION_SECRET` | string acak: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |
   | `ADMIN_PASSWORD` | password halaman dokter (minimal 10 karakter) |
   | `PORTAL_NAMA`, `PORTAL_INSTANSI` | opsional, judul di pojok kiri atas |

4. **Deploy**. Alamatnya misalnya `https://ekg-portal-xxx.vercel.app`.
   Domain sendiri (mis. `ekg.domainmu.id`) bisa ditambah nanti di Settings → Domains.

### 3. Hubungkan Raspi
1. Buka `https://<alamat-portal>/admin` → masuk dengan `ADMIN_PASSWORD` → **Alat** → isi nama
   (mis. "Raspi Lab") → **Buat kunci**. Salin kuncinya (hanya ditampilkan sekali).
2. Di Raspi, edit `config.py` aplikasi EKG:
   ```python
   PORTAL_URL = "https://ekg-portal-xxx.vercel.app"
   PORTAL_KEY = "ekg_...."
   ```
3. Buka ulang aplikasi EKG. Di MENU terlihat baris **Portal riwayat: siap**.

## Alur pemakaian

1. **PRINT** → pilih **Pasien baru** (isi nama, L/P, usia, centang persetujuan) atau
   **Pasien lama** (cari nama/kode) → pilih durasi → rekam.
2. Selesai: PDF dibuat, struk dicetak dengan **kode pasien** (nama depan + nomor, mis. `dimas01`),
   **PIN** 6 angka acak (khusus pasien baru), dan QR ke portal. Hasil terunggah otomatis.
3. Pasien scan QR di struk (kode sudah terisi) → ketik PIN → melihat riwayat. Bisa centang
   "Ingat saya di HP ini" (30 hari).

### Kode pasien & penangkal kode dobel
- Kode = nama depan (huruf kecil, maks 10 huruf) + nomor urut kosong pertama: `dimas01`, `dimas02`, ...
  Besar/kecil huruf tidak berpengaruh saat login. Kode lama (`EKG-X9AGKT`) tetap bisa dipakai.
- Raspi mengambil daftar kode terpakai dari portal (`/api/kode`) tiap 10 menit dan sebelum membuat
  pasien baru, jadi nomor tidak bentrok walaupun Raspi diinstal ulang.
- Tiap pasien punya **id internal** dari Raspi. Kalau kode yang dikirim ternyata milik orang lain
  (mis. Raspi diinstal ulang lalu dipakai offline), portal **menolak** (bukan menggabungkan), Raspi
  otomatis mengganti kode ke nomor kosong, mengirim ulang, dan menampilkan peringatan merah di MENU
  untuk cetak ulang struk.
- Kode bisa ditebak dari nama, jadi keamanan bertumpu pada PIN: 5x salah = akun dikunci 15 menit,
  dan 20x salah dari satu IP (di akun mana pun) = IP itu diblokir 15 menit.
4. Lupa PIN / struk hilang: petugas buka /admin → pasien → **Buat PIN baru**.

Tanpa internet di Raspi: hasil tetap tersimpan di antrean (`~/EKG-Rekaman/antrean/`) dan terkirim
sendiri begitu ada internet. Unggahan ganda tidak membuat data dobel.

## Batas paket gratis (penting untuk riset)

- **Supabase Free di-pause setelah 1 minggu tanpa aktivitas.** `vercel.json` sudah memasang cron
  harian (`/api/jaga`) untuk mencegahnya. Kalau tetap ter-pause (mis. libur panjang), buka dashboard
  Supabase → **Restore project**; data tidak hilang.
- **Database 500 MB.** Satu PDF ±0,5 MB, jadi muat sekitar **900 pemeriksaan**. Kalau mendekati batas,
  database jadi read-only: hapus PDF lama di SQL Editor (angka-angkanya tetap tersimpan):
  `delete from sesi_pdf where sesi_id in (select id from sesi where mulai_at < now() - interval '6 months');`
- Tidak ada backup otomatis di paket gratis. Backup manual sebulan sekali:
  Supabase → Database → Backups, atau `pg_dump "$DATABASE_URL" > backup.sql`.

## Uji di laptop (tanpa Supabase)

```bash
npm install
cp .env.example .env.local      # isi DATABASE_URL ke Postgres lokal, SESSION_SECRET, ADMIN_PASSWORD
psql "$DATABASE_URL" -f db/schema.sql
npm run buat-alat -- "Raspi Uji"  # mencetak PORTAL_KEY
npm run dev                      # http://localhost:3000
```

## Struktur

| File | Isi |
|---|---|
| `db/schema.sql` | tabel `pasien`, `sesi`, `sesi_pdf`, `alat`, `log_akses` |
| `db/migrasi-03-grafik.sql` | sekali, tabel grafik rekaman (`sesi_grafik`) untuk database lama |
| `db/migrasi-02-kode-nama.sql` | sekali, untuk database yang dibuat sebelum kode `dimas01` |
| `components/EcgPaper.js` | grafik rekaman di kertas EKG (25 mm/s, 10 mm/mV), sama dengan lembar 1 PDF |
| `app/api/kode` | daftar kode terpakai untuk Raspi (kunci alat) |
| `app/api/upload` | endpoint unggah dari Raspi (kunci alat, idempotent) |
| `app/api/login`, `app/riwayat`, `app/sesi/[id]`, `app/api/pdf/[id]` | halaman pasien |
| `app/admin/**`, `app/api/admin/**` | halaman dokter/petugas |
| `lib/auth.js` | cookie bertanda tangan, hash PIN (sama dengan `ekg/portal.py` di Raspi) |
