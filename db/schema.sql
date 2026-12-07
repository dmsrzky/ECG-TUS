-- =====================================================================
-- Portal Riwayat EKG - skema database
-- Jalankan sekali di Supabase: SQL Editor -> New query -> tempel -> Run.
-- Aman dijalankan ulang (IF NOT EXISTS).
-- =====================================================================

create extension if not exists pgcrypto;

-- Pasien. Kode + hash PIN dibuat di Raspi saat pemeriksaan pertama.
create table if not exists pasien (
  id            uuid primary key default gen_random_uuid(),
  kode          text not null unique,               -- mis. dimas01 (nama depan + nomor, dicetak di struk)
  nama          text not null default '',
  usia          int  check (usia between 0 and 130),
  jenis_kelamin text check (jenis_kelamin in ('L', 'P')),
  pin_hash      text not null,                      -- scrypt, tidak pernah PIN asli
  persetujuan_at timestamptz,                       -- waktu pasien menyetujui penyimpanan data
  uid_lokal     text,                               -- id internal pasien dari Raspi (penangkal kode dobel)
  gagal_login   int not null default 0,
  kunci_sampai  timestamptz,                        -- dikunci sementara setelah 5x PIN salah
  dibuat_at     timestamptz not null default now()
);

-- Alat (Raspi). Kunci API hanya boleh MENGUNGGAH, tidak bisa membaca data.
create table if not exists alat (
  id         uuid primary key default gen_random_uuid(),
  nama       text not null,
  kunci_hash text not null unique,                  -- sha256 dari kunci API
  aktif      boolean not null default true,
  terakhir_unggah timestamptz,
  dibuat_at  timestamptz not null default now()
);

-- Satu baris = satu pemeriksaan (isi yang sama dengan PDF hasil).
create table if not exists sesi (
  id            uuid primary key default gen_random_uuid(),
  uid           text not null unique,               -- id dari Raspi: unggahan ulang tidak dobel
  pasien_id     uuid not null references pasien(id) on delete cascade,
  alat_id       uuid references alat(id) on delete set null,
  mulai_at      timestamptz not null,
  durasi_s      real not null,
  mode          int  not null check (mode in (5, 10)),
  filter        text,
  hr_mean       real, hr_min real, hr_max real, mean_rr real,
  rmssd         real, sdnn real,
  jumlah_detak  int,
  tak_teratur_pct real,
  elektroda_lepas_s real,
  pengukuran    jsonb not null default '{}'::jsonb,  -- P dur, PR, QRS, QT/QTcF, aksis, RV5/SV1, kualitas
  dx_ringkas    text,                                -- DALAM BATAS NORMAL / PERLU PEMERIKSAAN LANJUT / ...
  dx_poin       jsonb not null default '[]'::jsonb,
  skrining      jsonb not null default '[]'::jsonb,  -- [{judul, status, catatan}]
  saran         jsonb not null default '[]'::jsonb,
  versi_app     text,
  diunggah_at   timestamptz not null default now()
);
create index if not exists sesi_pasien_waktu on sesi (pasien_id, mulai_at desc);

-- PDF dipisah dari tabel sesi supaya daftar riwayat tetap ringan.
create table if not exists sesi_pdf (
  sesi_id uuid primary key references sesi(id) on delete cascade,
  nama_file text not null,
  isi     bytea not null
);

-- Grafik rekaman (lembar 1 PDF) untuk ditampilkan di portal.
create table if not exists sesi_grafik (
  sesi_id uuid primary key references sesi(id) on delete cascade,
  data    jsonb not null
);

-- Jejak akses (siapa membuka data apa) - bagian dari perlindungan data pribadi.
create table if not exists log_akses (
  id        bigserial primary key,
  waktu     timestamptz not null default now(),
  pelaku    text not null,        -- 'pasien:<kode>', 'admin', 'alat:<nama>'
  aksi      text not null,        -- login, login_gagal, lihat_riwayat, unduh_pdf, unggah, reset_pin, hapus_pasien
  target    text,
  ip        text
);
create index if not exists log_akses_waktu on log_akses (waktu desc);
create index if not exists log_akses_ip on log_akses (ip, waktu desc);

-- Semua akses lewat server portal (kunci service/koneksi database).
-- RLS dinyalakan TANPA policy: kunci publik (anon) Supabase tidak bisa membaca apa pun.
alter table pasien    enable row level security;
alter table alat      enable row level security;
alter table sesi      enable row level security;
alter table sesi_pdf  enable row level security;
alter table sesi_grafik enable row level security;
alter table log_akses enable row level security;
