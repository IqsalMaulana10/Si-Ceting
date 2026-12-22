# 01. Logika Antropometri & Perhitungan Z-Score WHO

Dokumen ini menjelaskan proses dan logika matematis yang digunakan pada fitur **Cek Tumbuh Kembang Anak** (`/cek`), **Riwayat Anak** (`/anak/[id]`), serta **Input Massal Kader** (`/kader/input`).

Kode sumber utama:
- [`src/lib/who/zscore.ts`](../src/lib/who/zscore.ts)
- [`src/lib/who/who-tables.json`](../src/lib/who/who-tables.json)
- [`src/lib/who/zscore.test.ts`](../src/lib/who/zscore.test.ts)

---

## 1. Alur Proses Perhitungan Status Gizi

```mermaid
flowchart TD
  A["Input: Jenis Kelamin, Tgl Lahir, Tgl Ukur, BB (kg), TB/PB (cm), Cara Ukur"] --> B["Hitung Umur Bulan Penuh (0 - 60 Bulan)"]
  B --> C{"Cek Kesesuaian Cara Ukur"}
  C -->|"< 24 bln diukur berdiri"| D["Koreksi PB = TB + 0,7 cm"]
  C -->|">= 24 bln diukur berbaring"| E["Koreksi TB = PB - 0,7 cm"]
  C -->|Sesuai standar| F["Gunakan tinggi tanpa koreksi"]
  D --> G["Lookup Parameter L, M, S dari Tabel Resmi WHO"]
  E --> G
  F --> G
  G --> H["Hitung Z-Score: TB/U, BB/U, dan BB/TB"]
  H --> I{"Apakah |Z| > 3 pada BB/U atau BB/TB?"}
  I -->|Ya| J["Terapkan Koreksi Ekstrem WHO (SD23)"]
  I -->|Tidak| K["Gunakan Z-Score LMS"]
  J --> L["Klasifikasi Permenkes No. 2 Tahun 2020 & Status Si Ceting"]
  K --> L
```

---

## 2. Perhitungan Umur (Bulan Penuh)

Sesuai pedoman **Permenkes RI No. 2 Tahun 2020** dan buku KIA/KMS Posyandu, umur anak dihitung dalam **bulan penuh (completed months)**:

$$\text{Umur Bulan} = (Y_{\text{ukur}} - Y_{\text{lahir}}) \times 12 + (M_{\text{ukur}} - M_{\text{lahir}}) - \begin{cases} 1 & \text{jika } D_{\text{ukur}} < D_{\text{lahir}} \\ 0 & \text{lainnya} \end{cases}$$

Rentang umur yang dilayani kalkulator balita adalah **0 sampai 60 bulan**.

---

## 3. Koreksi Cara Mengukur Tinggi / Panjang Badan (±0,7 cm)

Standar antropometri WHO membedakan:
- **Anak usia < 24 bulan:** wajib diukur **berbaring** (Panjang Badan / PB). Bila diukur berdiri, hasilnya lebih pendek sekitar 0,7 cm sehingga sistem otomatis **menambah +0,7 cm**.
- **Anak usia ≥ 24 bulan:** wajib diukur **berdiri** (Tinggi Badan / TB). Bila diukur berbaring, hasilnya lebih panjang sekitar 0,7 cm sehingga sistem otomatis **mengurangi -0,7 cm**.

---

## 4. Rumus LMS WHO & Koreksi Nilai Ekstrem

Setiap titik umur (atau panjang/tinggi badan untuk indikator BB/TB) pada tabel resmi WHO memiliki tiga parameter:
- $L$ (*Box-Cox power* / kemencengan distribusi)
- $M$ (*Median*)
- $S$ (*Generalized coefficient of variation*)

Rumus dasar Z-score untuk nilai pengukuran $y$:

$$z = \begin{cases} \dfrac{(y / M)^L - 1}{L \cdot S} & \text{jika } L \neq 0 \\[10pt] \dfrac{\ln(y / M)}{S} & \text{jika } L = 0 \end{cases}$$

### Koreksi Nilai Ekstrem ($|z| > 3$) pada BB/U dan BB/TB
Distribusi berat badan memiliki kemencengan (*skewness*) sehingga WHO menetapkan linierisasi ketika $|z| > 3$:
- Jika $z > 3$:
  $$z_{\text{koreksi}} = 3 + \frac{y - \text{SD}_{3}}{\text{SD}_{23}^+}, \quad \text{dengan } \text{SD}_{23}^+ = \text{SD}_{3} - \text{SD}_{2}$$
- Jika $z < -3$:
  $$z_{\text{koreksi}} = -3 + \frac{y - \text{SD}_{-3}}{\text{SD}_{23}^-}, \quad \text{dengan } \text{SD}_{23}^- = \text{SD}_{-2} - \text{SD}_{-3}$$

*(Untuk indikator TB/U, karena $L = 1$ berdistribusi normal simetris, rumus LMS langsung berlaku di seluruh rentang).*

---

## 5. Klasifikasi Status Gizi

### A. Kategori Resmi Permenkes No. 2 Tahun 2020

| Indikator | Ambang Batas Z-Score | Kategori Resmi |
|---|---|---|
| **TB/U atau PB/U** | $z < -3{,}0$ | Sangat pendek (*severely stunted*) |
| | $-3{,}0 \le z < -2{,}0$ | Pendek (*stunted*) |
| | $-2{,}0 \le z \le +3{,}0$ | Normal |
| | $z > +3{,}0$ | Tinggi |
| **BB/U** | $z < -3{,}0$ | Berat badan sangat kurang |
| | $-3{,}0 \le z < -2{,}0$ | Berat badan kurang |
| | $-2{,}0 \le z \le +1{,}0$ | Berat badan normal |
| | $z > +1{,}0$ | Risiko berat badan lebih |
| **BB/TB atau BB/PB** | $z < -3{,}0$ | Gizi buruk |
| | $-3{,}0 \le z < -2{,}0$ | Gizi kurang |
| | $-2{,}0 \le z \le +1{,}0$ | Gizi baik |
| | $+1{,}0 < z \le +2{,}0$ | Berisiko gizi lebih |
| | $+2{,}0 < z \le +3{,}0$ | Gizi lebih |
| | $z > +3{,}0$ | Obesitas |

### B. Status Deteksi Dini "Si Ceting" (Mudah Dipahami Warga)

Agar orang tua dan kader bisa melakukan pencegahan sebelum anak jatuh ke kategori stunting ($z < -2$), Si Ceting memetakan hasil TB/U ke 4 status warna:

1. 🟢 **Normal:** $z_{\text{TB/U}} \ge -1{,}0$ dan tidak mengalami penurunan tren grafik yang tajam.
2. 🟡 **Waspada (Risiko Stunting):**
   - $-2{,}0 \le z_{\text{TB/U}} < -1{,}0$, **ATAU**
   - $z_{\text{TB/U}} < 0$ dan mengalami penurunan $\ge 0{,}5\text{ SD}$ dibandingkan pengukuran bulan sebelumnya (*growth faltering*).
3. 🟠 **Stunting:** $-3{,}0 \le z_{\text{TB/U}} < -2{,}0$.
4. 🔴 **Stunting Berat:** $z_{\text{TB/U}} < -3{,}0$.

### C. Deteksi Salah Input (WHO Biologically Implausible Values)
Jika nilai Z-score berada di luar batas biologis wajar ($z_{\text{TB/U}} < -6$ atau $> +6$, $z_{\text{BB/U}} < -6$ atau $> +5$, $z_{\text{BB/TB}} < -5$ atau $> +5$), sistem menolak penyimpanan otomatis atau menampilkan peringatan agar kader/ibu memeriksa kembali apakah ada salah ketik angka berat, tinggi, atau tanggal lahir.

---

## 6. Data Pelengkap: Lingkar Kepala (LK) & LILA

Di Posyandu, selain BB dan TB, kader juga mencatat **Lingkar Kepala (LK)** dan **Lingkar Lengan Atas (LILA)**. Keduanya disimpan di tabel `measurements` (kolom `lingkar_kepala_cm` dan `lila_cm`, migrasi [`0003_lk_lila.sql`](../supabase/migrations/0003_lk_lila.sql)) dan **opsional**.

> **Penting:** LK dan LILA **tidak dipakai untuk menentukan stunting**. Status stunting tetap hanya dari **TB/U** (jenis kelamin + tanggal lahir + tinggi/panjang badan). Dengan demikian alur pada bagian 1 sampai 5 tidak berubah.

| Data | Fungsi | Perlakuan di aplikasi |
|---|---|---|
| **LK** | Memantau pertumbuhan kepala (mis. mikrosefali) | Dicatat dan ditampilkan di riwayat dan export Excel. Rentang valid 20 sampai 65 cm. Belum ada z-score LK/U. |
| **LILA** | Skrining gizi kurang / gizi buruk akut | Rentang valid 5 sampai 30 cm. Dinilai **hanya untuk usia 6 sampai 59 bulan**: < 11,5 cm gizi buruk, 11,5 sampai < 12,5 cm gizi kurang, >= 12,5 cm normal. |

Logika penilaian ada di [`src/lib/ukuran-pelengkap.ts`](../src/lib/ukuran-pelengkap.ts) (dengan unit test `ukuran-pelengkap.test.ts`). Input tersedia di form pengukuran halaman anak dan di Input Massal Mode Kader; kolom **LK (cm)**, **LILA (cm)**, dan **Status LILA** juga muncul pada sheet *Data Anak* di export Excel.
