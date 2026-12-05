-- Migrasi ke kode pasien berbasis nama ("dimas01"). Jalankan SEKALI di Supabase SQL Editor.
-- Kode lama (mis. X9AGKT) tetap bisa dipakai login; hanya diubah ke huruf kecil.
alter table pasien add column if not exists uid_lokal text;
update pasien set kode = lower(kode) where kode <> lower(kode);
create index if not exists log_akses_ip on log_akses (ip, waktu desc);
