-- Si Ceting - skema awal (Minggu 2)
-- Jalankan di Supabase: SQL Editor -> New query -> tempel semua -> Run.
-- Aman dijalankan ulang (memakai IF NOT EXISTS / OR REPLACE).

create extension if not exists pgcrypto;

/* ------------------------------------------------------------------ */
/* Referensi: dusun                                                    */
/* ------------------------------------------------------------------ */
create table if not exists public.dusun (
  id serial primary key,
  nama text not null unique
);

insert into public.dusun (nama) values
  ('Pucangsari'),('Sogo'),('Nangsri Kidul'),('Nangsri Lor'),('Pace'),
  ('Cuwelo Lor'),('Soka'),('Mranggan'),('Panggul Kulon'),('Bulu'),
  ('Jati'),('Gebang'),('Panggul Tengah'),('Gunungkunir'),('Plebengan Kidul'),
  ('Plebengan Tengah'),('Plebengan Lor'),('Panggul Wetan'),('Cuwelo Kidul'),('Kropak')
on conflict (nama) do nothing;

/* ------------------------------------------------------------------ */
/* Profil pengguna (1:1 dengan auth.users)                             */
/* Akun hanya dibuat oleh admin lewat server (service role).           */
/* ------------------------------------------------------------------ */
create sequence if not exists public.profile_kode_seq start 1;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  kode text not null unique default ('CR-' || lpad(nextval('public.profile_kode_seq')::text, 4, '0')),
  nama text not null,
  no_hp text,
  role text not null check (role in ('warga','kader','bidan','desa','admin')),
  dusun_id int references public.dusun(id),
  aktif boolean not null default true,
  catatan text,
  created_at timestamptz not null default now()
);

/* ------------------------------------------------------------------ */
/* Anak                                                                */
/* ------------------------------------------------------------------ */
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.profiles(id) on delete set null, -- akun ibu/wali (boleh kosong)
  nama text not null,
  jenis_kelamin text not null check (jenis_kelamin in ('L','P')),
  tanggal_lahir date not null,
  dusun_id int not null references public.dusun(id),
  rt text,
  rw text,
  nama_ibu text,
  aktif boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);
create index if not exists children_dusun_idx on public.children(dusun_id);
create index if not exists children_parent_idx on public.children(parent_id);

/* ------------------------------------------------------------------ */
/* Pengukuran (z-score dihitung di server memakai tabel WHO)           */
/* ------------------------------------------------------------------ */
create table if not exists public.measurements (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  tanggal_ukur date not null,
  umur_bulan int not null check (umur_bulan between 0 and 60),
  berat_kg numeric(4,1) not null check (berat_kg > 0 and berat_kg < 40),
  tinggi_cm numeric(4,1) not null check (tinggi_cm > 20 and tinggi_cm < 150),
  cara_ukur text not null check (cara_ukur in ('berbaring','berdiri')),
  z_tbu numeric(5,2),
  z_bbu numeric(5,2),
  z_bbtb numeric(5,2),
  kategori_tbu text,
  kategori_bbu text,
  kategori_bbtb text,
  status text check (status in ('normal','waspada','stunting','stunting_berat')),
  sumber text not null default 'posyandu' check (sumber in ('posyandu','mandiri')),
  diinput_oleh uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  unique (child_id, tanggal_ukur)
);
create index if not exists measurements_child_idx on public.measurements(child_id, tanggal_ukur desc);

/* ------------------------------------------------------------------ */
/* Catatan audit (siapa melakukan apa pada data sensitif)              */
/* ------------------------------------------------------------------ */
create table if not exists public.audit_log (
  id bigserial primary key,
  actor uuid references public.profiles(id) on delete set null,
  aksi text not null,
  target text,
  detail jsonb,
  waktu timestamptz not null default now()
);

/* ------------------------------------------------------------------ */
/* Fungsi bantu untuk RLS                                              */
/* ------------------------------------------------------------------ */
create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and aktif
$$;

create or replace function public.app_dusun() returns int
language sql stable security definer set search_path = public as $$
  select dusun_id from public.profiles where id = auth.uid() and aktif
$$;

/* ------------------------------------------------------------------ */
/* Row Level Security                                                  */
/* Penulisan data dilakukan lewat server (service role) setelah cek     */
/* peran, jadi di sini hanya kebijakan MEMBACA.                        */
/* ------------------------------------------------------------------ */
alter table public.dusun enable row level security;
alter table public.profiles enable row level security;
alter table public.children enable row level security;
alter table public.measurements enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists dusun_read on public.dusun;
create policy dusun_read on public.dusun for select to authenticated using (true);

-- Profil: diri sendiri; bidan/desa/admin semua; kader hanya warga di dusunnya
drop policy if exists profiles_read on public.profiles;
create policy profiles_read on public.profiles for select to authenticated using (
  id = auth.uid()
  or public.app_role() in ('bidan','desa','admin')
  or (public.app_role() = 'kader' and role = 'warga' and dusun_id = public.app_dusun())
);

-- Anak: ibu hanya anaknya; kader dusunnya; bidan/desa/admin semua
drop policy if exists children_read on public.children;
create policy children_read on public.children for select to authenticated using (
  parent_id = auth.uid()
  or public.app_role() in ('bidan','desa','admin')
  or (public.app_role() = 'kader' and dusun_id = public.app_dusun())
);

drop policy if exists measurements_read on public.measurements;
create policy measurements_read on public.measurements for select to authenticated using (
  exists (
    select 1 from public.children c
    where c.id = measurements.child_id
      and (
        c.parent_id = auth.uid()
        or public.app_role() in ('bidan','desa','admin')
        or (public.app_role() = 'kader' and c.dusun_id = public.app_dusun())
      )
  )
);

drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated using (
  public.app_role() = 'admin'
);

-- Tidak ada policy insert/update/delete untuk pengguna biasa: semua penulisan lewat server.
revoke all on public.profiles, public.children, public.measurements, public.audit_log from anon;
revoke insert, update, delete on public.profiles, public.children, public.measurements, public.audit_log from authenticated;
