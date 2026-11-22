# Si Ceting (Candirejo Cegah Stunting)

Sistem Informasi Pemantauan Tumbuh Kembang Balita, Edukasi Gizi Lokal, dan Manajemen Posyandu untuk **Desa Candirejo, Kecamatan Semanu, Kabupaten Gunungkidul, D.I. Yogyakarta**.

---

## Daftar Dokumentasi Proses & Logika Sistem

Seluruh dokumentasi proses bisnis, rumus perhitungan medis, dan arsitektur teknis tersimpan di folder [`docs/`](./docs):

1. [**01 - Logika Antropometri & Perhitungan Z-Score WHO**](./docs/01-logika-antropometri-who.md)
   Rumus LMS WHO, tabel referensi 0–60 bulan, koreksi cara ukur berbaring vs berdiri (±0,7 cm), koreksi nilai ekstrem, klasifikasi Permenkes No. 2 Tahun 2020, dan logika status **Waspada (Risiko Stunting)**.
2. [**02 - Alur Autentikasi (ID + Password + PIN) & Hak Akses RLS**](./docs/02-alur-autentikasi-dan-hak-akses.md)
   Proses pembuatan akun tertutup oleh Admin Desa, mekanisme kredensial ganda (`password::pin`), serta pembatasan akses data per dusun dan per orang tua dengan Row Level Security (RLS) Supabase.
3. [**03 - Proses Mode Kader, Dashboard Desa & Export Laporan Excel**](./docs/03-proses-mode-kader-dan-dashboard-desa.md)
   Alur pencatatan Posyandu (input tunggal & input massal), algoritma perhitungan prevalensi stunting 20 dusun, penentuan Dusun Prioritas Intervensi, reminder WhatsApp, absensi digital, dan struktur export Excel.
4. [**04 - Logika Menu MPASI Lokal, Kalkulator Budget 10rb, Kebun Gizi & Tanya Kader**](./docs/04-logika-mpasi-kalkulator-budget-dan-kebun.md)
   Standar PMBA Kemenkes berdasarkan kelompok usia, algoritma kalkulator belanja warung vs bahan pekarangan, hitung mundur panen Kebun Gizi, dan alur konsultasi warga–kader.

---

## Akun Percontohan (Demo)

| Peran | ID Pengguna | Password | PIN | Hak Akses Utama |
|---|---|---|---|---|
| **Admin Desa** | `CR-0001` | `YudPMJ8v` | `620303` | Membuat akun warga/kader/desa, reset password & PIN (`/admin`) |
| **Pemerintah Desa** | `CR-0002` | `Desa1234` | `123456` | Dashboard pantauan stunting 20 dusun & unduh laporan desa (`/desa`) |
| **Kader Posyandu** | `CR-0003` | `Kader123` | `654321` | Kelola balita Dusun Pucangsari, input massal, rekap & absensi (`/kader`) |
| **Warga / Ibu** | `CR-0004` | `Warga123` | `112233` | Pantau grafik WHO & riwayat tumbuh kembang anak sendiri (`/anak`) |

---

## Cara Menjalankan di Komputer Lokal

1. Pastikan variabel lingkungan di `.env.local` sudah terisi (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`).
2. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
3. Buka `http://localhost:3000` di browser.
4. Untuk menjalankan pengujian otomatis (23 unit test akurasi tabel WHO):
   ```bash
   npx vitest run
   ```
