# 04. Logika Menu MPASI Lokal, Kalkulator Budget 10rb, Kebun Gizi & Tanya Kader

Dokumen ini menjelaskan logika sistem pada fitur-fitur edukasi dan ketahanan pangan keluarga yang dirancang khusus untuk menjawab keterbatasan ekonomi dan kondisi geografis Desa Candirejo, Semanu, Gunungkidul.

Kode sumber utama:
- [`src/lib/mpasi-data.ts`](../src/lib/mpasi-data.ts)
- [`src/app/resep/`](../src/app/resep)
- [`src/app/budget/BudgetClient.tsx`](../src/app/budget/BudgetClient.tsx)
- [`src/lib/kebun-data.ts`](../src/lib/kebun-data.ts)
- [`src/app/kebun/KebunClient.tsx`](../src/app/kebun/KebunClient.tsx)
- [`src/lib/faq-data.ts`](../src/lib/faq-data.ts)
- [`src/app/tanya/`](../src/app/tanya)

---

## 1. Logika Menu MPASI & Gizi Lokal Murah (`/resep`)

Fitur ini memadukan **potensi pangan lokal Desa Candirejo** (daun kelor pekarangan, telur ayam, tempe kedelai, ikan lele budidaya ember, hati ayam, bayam, kangkung, kacang hijau, dan ubi jalar) dengan **Standar Pemberian Makan Bayi dan Anak (PMBA) Kemenkes RI**.

### Pemetaan Tekstur & Takaran Otomatis per Kelompok Usia
Setiap resep memiliki aturan adaptasi tekstur dan volume porsi berdasarkan 3 kelompok usia balita:

| Kelompok Usia | Tekstur Makanan | Frekuensi Harian | Takaran per Makan (Mangkuk 250 ml) |
|---|---|---|---|
| **6 – 8 Bulan** | Bubur kental lumat / disaring kawat (tidak tumpah saat sendok dimiringkan) | 2–3x makan utama + 1–2x selingan + ASI | Mulai 2–3 sdm, naik bertahap hingga ½ mangkuk (125 ml) |
| **9 – 11 Bulan** | Nasi tim / cincang halus atau kasar + *finger food* | 3–4x makan utama + 1–2x selingan + ASI | ½ sampai ¾ mangkuk (125 – 175 ml) |
| **12 – 23 Bulan** | Makanan keluarga (diiris/dicincang bila perlu) | 3–4x makan utama + 1–2x selingan + ASI | ¾ sampai 1 mangkuk penuh (200 – 250 ml) |

Saat ibu memilih filter usia di `/resep`, sistem otomatis menampilkan kotak standar Kemenkes beserta instruksi pengolahan tekstur spesifik untuk usia tersebut pada setiap kartu resep.

---

## 2. Algoritma Kalkulator "Budget 10rb Bisa Masak Apa Hari Ini?" (`/budget`)

Kalkulator ini membantu ibu menyusun menu MPASI padat protein hewani dengan uang belanja harian terbatas (misal Rp 5.000 – Rp 15.000).

```mermaid
flowchart TD
  A["Input Ibu: Nominal Budget (mis. Rp 10.000) + Kelompok Usia Anak"] --> B["Ibu Mencentang Bahan yang Sudah Ada di Rumah/Pekarangan"]
  B --> C["Filter Resep yang Sesuai Kelompok Usia Anak"]
  C --> D["Hitung Ulang Harga Tiap Resep: Bahan yang Ada di Rumah = Rp 0"]
  D --> E["Tandai Menu yang Total Belanja Warungnya <= Budget"]
  E --> F{"Ada >= 2 Menu yang Total Gabungannya <= Budget?"}
  F -->|Ya| G["Rekomendasikan Paket Kombo 2 Menu Sehari + Hitung Sisa Uang"]
  F -->|Tidak| H["Tampilkan Daftar Menu Tunggal Termurah beserta Rincian Belanja Warung"]
```

### Rumus Perhitungan Belanja Warung & Penghematan Pekarangan
Untuk setiap resep $R$ yang memiliki daftar bahan $B = \{b_1, b_2, \dots, b_n\}$ dan himpunan bahan yang dimiliki warga di rumah/kebun $H$:

$$\text{BiayaKeluar}(b_i) = \begin{cases} 0 & \text{jika } b_i \in H \text{ atau } \text{harga}(b_i) = 0 \\ \text{harga}(b_i) & \text{jika harus dibeli di warung} \end{cases}$$

$$\text{TotalBelanja}(R) = \sum_{i=1}^{n} \text{BiayaKeluar}(b_i), \qquad \text{Hemat}(R) = \text{EstimasiWarung}(R) - \text{TotalBelanja}(R)$$

Selain menampilkan menu tunggal yang memenuhi $\text{TotalBelanja}(R) \le \text{Budget}$, algoritma juga mencari pasangan dua menu $(R_a, R_b)$ yang memenuhi:

$$\text{TotalBelanja}(R_a) + \text{TotalBelanja}(R_b) \le \text{Budget}$$

untuk direkomendasikan sebagai **Paket Kombo Harian (4–5 Porsi Makan)** sehingga uang Rp 10.000 dapat mencukupi makan utama sekaligus selingan sore anak.

---

## 3. Logika Kebun Gizi Keluarga & Hitung Mundur Panen (`/kebun`)

Dirancang khusus untuk lahan pekarangan kering kawasan karst Gunungkidul (tanam di ember bekas, polybag, dan pagar hidup dengan penyiraman air cucian beras):
1. **Basis Data Tanaman (`GARDEN_GUIDES`):** Memuat durasi panen (`durasiPanenHari`), kebutuhan air, manfaat gizi, langkah tanam, tips tahan kemarau, dan tahapan *checklist* perawatan (Pohon Kelor 30 hari, Budikdamber Lele & Kangkung 21/60 hari, Bayam Polybag 25 hari, Kangkung Ember 21 hari).
2. **Hitung Mundur & Progres Bar Panen:**
   Saat warga mencatat tanggal tanam $T_{\text{tanam}}$, sistem menghitung:
   $$\text{Umur Hari} = \max\left(0, \left\lfloor \frac{T_{\text{hari ini}} - T_{\text{tanam}}}{86.400.000\text{ ms}} \right\rfloor\right)$$
   $$\text{Sisa Hari Panen} = \max(0, \text{DurasiPanen} - \text{Umur Hari}), \qquad \text{Progres (\%)} = \min\left(100, \text{round}\left(\frac{\text{Umur Hari}}{\text{DurasiPanen}} \times 100\right)\right)$$
3. **Penyimpanan Lokal (`useSyncExternalStore` + `localStorage`):** Progres centang tahapan perawatan dan status panen disimpan langsung di memori peramban HP warga agar cepat dan tidak membebani kuota internet.

---

## 4. Alur Konsultasi / Tanya Kader & Solusi GTM (`/tanya`)

1. **Basis Pengetahuan FAQ Terstruktur:** Menyediakan panduan instan untuk masalah tersering di desa (anak GTM/susah makan, cara memasak daun kelor agar tidak pahit, cara membuat MPASI lumat dengan saringan kawat tanpa blender, perbedaan pendek keturunan vs stunting, pentingnya protein hewani, dan pencegahan stunting sejak ibu hamil).
2. **Papan Konsultasi Dua Arah:**
   - Warga mengirim pertanyaan (nama, dusun, usia anak, keluhan) yang disimpan ke database Supabase (`aksi = 'tanya_kader'`).
   - Kader Posyandu atau Bidan Desa yang login melihat tombol **Balas** pada setiap pertanyaan yang belum terjawab dan menyimpan jawabannya (`aksi = 'jawab_kader'`), sehingga diskusi tersebut juga menjadi bahan edukasi bagi ibu-ibu lain di Desa Candirejo.
   - Tersedia pula tombol **Chat via WhatsApp** yang merangkai data nama, dusun, usia anak, dan keluhan menjadi teks WhatsApp siap kirim.
