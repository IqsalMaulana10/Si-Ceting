-- Si Ceting - tampilan rekap (Minggu 2)
-- Jalankan di SQL Editor Supabase setelah 0001_init.sql.
-- Semua view memakai security_invoker, jadi tetap tunduk pada RLS pengguna yang membaca.

-- Pengukuran terakhir tiap anak
create or replace view public.child_latest
with (security_invoker = true) as
select distinct on (m.child_id) m.*
from public.measurements m
order by m.child_id, m.tanggal_ukur desc;

-- Satu pengukuran terakhir per anak per bulan
create or replace view public.child_month
with (security_invoker = true) as
select distinct on (m.child_id, date_trunc('month', m.tanggal_ukur))
  date_trunc('month', m.tanggal_ukur)::date as bulan,
  m.child_id,
  c.dusun_id,
  m.status,
  m.z_tbu
from public.measurements m
join public.children c on c.id = m.child_id
order by m.child_id, date_trunc('month', m.tanggal_ukur), m.tanggal_ukur desc;

-- Rekap bulanan per dusun
create or replace view public.rekap_bulanan
with (security_invoker = true) as
select
  bulan,
  dusun_id,
  count(*)::int as total,
  count(*) filter (where status = 'normal')::int as normal,
  count(*) filter (where status = 'waspada')::int as waspada,
  count(*) filter (where status = 'stunting')::int as stunting,
  count(*) filter (where status = 'stunting_berat')::int as stunting_berat
from public.child_month
group by bulan, dusun_id;

grant select on public.child_latest, public.child_month, public.rekap_bulanan to authenticated;
revoke all on public.child_latest, public.child_month, public.rekap_bulanan from anon;
