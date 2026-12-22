-- Si Ceting - 0003: Lingkar Kepala (LK) dan Lingkar Lengan Atas (LILA)
-- Jalankan di SQL Editor Supabase setelah 0002_views.sql, SEBELUM memakai versi aplikasi
-- yang menampilkan LK/LILA (halaman detail anak dan export Excel membaca kolom ini).
--
-- Keduanya OPSIONAL dan hanya data pendukung pemantauan tumbuh kembang.
-- Status stunting tetap dihitung dari tinggi badan menurut umur (TB/U), tidak berubah.

alter table public.measurements
  add column if not exists lingkar_kepala_cm numeric(4,1)
    check (lingkar_kepala_cm is null or (lingkar_kepala_cm >= 20 and lingkar_kepala_cm <= 65)),
  add column if not exists lila_cm numeric(4,1)
    check (lila_cm is null or (lila_cm >= 5 and lila_cm <= 30));

comment on column public.measurements.lingkar_kepala_cm is 'Lingkar kepala (cm), opsional';
comment on column public.measurements.lila_cm is 'Lingkar lengan atas (cm), opsional; dinilai untuk usia 6-59 bulan';
