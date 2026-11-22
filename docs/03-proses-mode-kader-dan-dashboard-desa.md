# 03. Proses Mode Kader, Dashboard Desa & Export Laporan Excel

Dokumen ini menjelaskan alur kerja operasional Kader Posyandu Nyawiji dan Pemerintah Desa Candirejo di dalam sistem Si Ceting.

Kode sumber utama:
- [`src/lib/pengukuran.ts`](../src/lib/pengukuran.ts)
- [`src/lib/kader-data.ts`](../src/lib/kader-data.ts)
- [`src/lib/rekap.ts`](../src/lib/rekap.ts)
- [`src/app/kader/`](../src/app/kader)
- [`src/app/desa/page.tsx`](../src/app/desa/page.tsx)
- [`src/app/laporan/export/route.ts`](../src/app/laporan/export/route.ts)

---

## 1. Alur Kerja Kader Posyandu (`/kader`)

```mermaid
flowchart LR
  A["1. Daftarkan Anak Baru (/kader/anak)"] --> B["2. Hari-H Posyandu: Input Massal BB & TB (/kader/input)"]
  B --> C["3. Server Hitung Z-Score WHO & Simpan Riwayat"]
  C --> D["4. Rekap Otomatis per Dusun (/kader/rekap)"]
  D --> E["5. Unduh Laporan Excel (.xlsx) untuk Kelurahan/Puskesmas"]
```

### A. Pendaftaran Data Balita & Hubungkan Orang Tua (`/kader/anak`)
- Kader menginput nama anak, jenis kelamin (`L`/`P`), tanggal lahir, nama ibu, RT/RW.
- Untuk akun berperan `kader`, kolom dusun **otomatis terkunci** ke dusun kader tersebut sehingga tidak terjadi salah input dusun.
- Kader dapat memasukkan **ID Akun Orang Tua** (misal `CR-0004`) saat pendaftaran maupun menyusul lewat fitur **Hubungkan ke Akun Orang Tua** di halaman detail anak (`/anak/[id]`). Begitu terhubung, ibu balita langsung dapat memantau grafik anaknya dari HP sendiri.

### B. Logika Input Massal Posyandu (`/kader/input`)
Saat hari pelaksanaan Posyandu, kader harus menimbang puluhan balita dalam waktu singkat:
1. Kader memilih satu **Tanggal Posyandu** di bagian atas halaman.
2. Sistem menampilkan daftar seluruh balita aktif di dusun tersebut beserta catatan pengukuran bulan sebelumnya sebagai pembanding.
3. Kader cukup mengetik **BB (kg)** dan **TB/PB (cm)** pada baris anak yang hadir saja (baris anak yang tidak hadir dibiarkan kosong dan otomatis dilewati).
4. Sistem secara otomatis menentukan cara ukur standar berdasarkan umur anak pada tanggal tersebut (`< 24 bulan` = berbaring, `>= 24 bulan` = berdiri).
5. Saat tombol **Simpan** ditekan, server memproses tiap baris melalui fungsi `saveMeasurement()`:
   - Mengambil `z_tbu` pengukuran sebelumnya dari database untuk mendeteksi apakah grafik anak turun $\ge 0{,}5\text{ SD}$.
   - Menghitung `z_tbu`, `z_bbu`, `z_bbtb`, kategori Permenkes, dan status Si Ceting.
   - Menyimpan dengan mekanisme `UPSERT` pada `(child_id, tanggal_ukur)` sehingga jika kader mengoreksi angka di hari yang sama, data diperbarui tanpa duplikasi.

---

## 2. Logika Rekapitulasi & Dashboard Pemerintah Desa (`/desa`)

Selama ini data stunting hanya tersimpan di pihak kesehatan tanpa pantauan langsung dari pihak desa. Dashboard Desa (`/desa`) menjawab masalah tersebut secara *real-time*:

### A. Penentuan Status Terakhir Tiap Balita
Fungsi `loadChildrenWithLatest()` mengambil seluruh anak aktif beserta pengukuran paling mutakhir (`tanggal_ukur` terbaru) milik masing-masing anak.

### B. Rumus Prevalensi Stunting per Dusun
Untuk setiap dusun dari 20 dusun di Desa Candirejo, fungsi `ringkas()` dan `prevalensi()` di [`src/lib/rekap.ts`](../src/lib/rekap.ts) menghitung:
- $\text{Total Anak}$: Jumlah balita aktif terdaftar di dusun tersebut.
- $\text{Diukur}$: Jumlah balita yang sudah memiliki minimal 1 catatan pengukuran.
- $\text{Stunting Total} = \text{Jumlah Stunting } (-3 \le z < -2) + \text{Jumlah Stunting Berat } (z < -3)$.
- **Persentase Prevalensi Stunting Dusun:**
  $$\text{Prevalensi (\%)} = \frac{\text{Stunting} + \text{Stunting Berat}}{\text{Jumlah Anak Diukur}} \times 100\%$$

### C. Penentuan "Dusun Prioritas Penanganan Intervensi Gizi"
Dashboard Desa secara otomatis mengurutkan ke-20 dusun berdasarkan persentase prevalensi tertinggi dan mengangkat **3 Dusun Tertinggi** ke kotak peringatan **Dusun Prioritas Penanganan Intervensi Gizi**, sehingga Kepala Desa dan perangkat desa tahu persis dusun mana yang membutuhkan alokasi PMT (Pemberian Makanan Tambahan) dan penyuluhan terlebih dahulu.

---

## 3. Struktur Export Laporan Excel (`/laporan/export`)

Route Handler [`src/app/laporan/export/route.ts`](../src/app/laporan/export/route.ts) menggunakan pustaka `ExcelJS` untuk menghasilkan file `.xlsx` siap cetak dengan 2 *worksheet*:
1. **Sheet 1 (`Rekap per Dusun`):** Tabel rekapitulasi 20 dusun (Jumlah Anak, Sudah Diukur, Normal, Waspada, Stunting, Stunting Berat, % Stunting) lengkap dengan baris **TOTAL** di bagian bawah.
2. **Sheet 2 (`Data Anak`):** Daftar lengkap per individu balita (No, Nama Anak, JK, Tgl Lahir, Umur Bulan, Dusun, RT, RW, Nama Ibu, Tgl Ukur Terakhir, BB, TB/PB, Z-score TB/U, dan Status) dengan **pewarnaan sel otomatis** (Hijau untuk Normal, Kuning untuk Waspada, Oranye untuk Stunting, Merah Muda untuk Stunting Berat) serta fitur *Freeze Header* & *Auto-Filter*.

---

## 4. Jadwal, Reminder WhatsApp & Absensi Digital Posyandu (`/posyandu`)

1. **Reminder WhatsApp Satu Klik:** Fungsi `buildWaReminderUrl()` menyusun tautan `https://wa.me/?text=...` berisi pesan pengingat terformat untuk masing-masing dari 20 dusun (lengkap dengan tanggal, jam, lokasi Balai Padukuhan, agenda PMT, dan pengingat membawa buku KIA/KMS).
2. **Absensi Digital Kader:** Kader yang login dapat memilih tanggal Posyandu, mencentang daftar balita yang hadir, mengisi jumlah kader bertugas serta menu PMT yang dibagikan, lalu menyimpannya ke database untuk rekap kehadiran bulanan.
