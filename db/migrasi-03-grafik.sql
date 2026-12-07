-- Grafik rekaman EKG per pemeriksaan (sama dengan lembar 1 PDF). Jalankan SEKALI di Supabase SQL Editor.
create table if not exists sesi_grafik (
  sesi_id uuid primary key references sesi(id) on delete cascade,
  data    jsonb not null                -- {fs, rows, judul, catatan, cells:[{l, r, t, y:[uV...]}]}
);
alter table sesi_grafik enable row level security;
