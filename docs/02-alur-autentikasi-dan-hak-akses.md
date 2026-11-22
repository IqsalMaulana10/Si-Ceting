# 02. Alur Autentikasi (ID + Password + PIN) & Hak Akses RLS

Karena sistem mengelola **data kesehatan balita riil** Desa Candirejo, pendaftaran akun tidak dibuka secara bebas (*no public self-registration*). Seluruh akun diterbitkan secara terverifikasi oleh **Admin Desa**.

Kode sumber utama:
- [`src/lib/credentials.ts`](../src/lib/credentials.ts)
- [`src/lib/accounts.ts`](../src/lib/accounts.ts)
- [`src/lib/auth.ts`](../src/lib/auth.ts)
- [`src/proxy.ts`](../src/proxy.ts)
- [`supabase/migrations/0001_init.sql`](../supabase/migrations/0001_init.sql)

---

## 1. Alur Pendaftaran & Reset Akun oleh Admin Desa

```mermaid
sequenceDiagram
  participant W as Warga / Kader
  participant A as Admin Desa (/admin)
  participant S as Server Next.js (Secret Key)
  participant DB as Supabase Auth & Postgres

  W->>A: Mengajukan pembuatan akun / Lapor lupa password-PIN
  A->>S: Input Nama Lengkap, Peran, Dusun, No. HP
  S->>S: Generate Password (8 karakter) & PIN (6 angka)
  S->>DB: Buat user Auth + Insert tabel profiles (auto-sequence CR-xxxx)
  DB-->>S: Kembalikan ID Unik (misal CR-0005)
  S->>DB: Update email sintetis cr-0005@akun.siceting.id & catat di audit_log
  S-->>A: Tampilkan Kartu Kredensial (ID, Password, PIN) + Tombol Salin WA
  A->>W: Kirim ID, Password, dan PIN ke WhatsApp Warga/Kader
```

### Mengapa Menggunakan Kredensial Ganda (`Password` + `PIN 6 Angka`)?
1. **ID Unik (`CR-0001`, `CR-0002`, dst.):** Dibuat otomatis oleh *sequence* Postgres `profile_kode_seq` sehingga warga desa tidak wajib memiliki alamat email untuk bisa memiliki akun. Di balik layar, sistem memetakannya ke email internal `cr-xxxx@akun.siceting.id`.
2. **Penggabungan Kredensial (`password::pin`):** Pada saat pembuatan akun maupun saat login di [`src/lib/credentials.ts`](../src/lib/credentials.ts), password dan PIN 6 digit digabung dengan fungsi `credential(password, pin)` menjadi `${password}::${pin}` sebelum diverifikasi ke Supabase Auth. Dengan cara ini, **PIN tidak mungkin dilewati (*bypass*)** meskipun seseorang memanggil endpoint Auth secara langsung.

---

## 2. Alur Login & Redirection Otomatis Berdasarkan Peran

Saat pengguna masuk di halaman `/masuk` ([`src/app/masuk/actions.ts`](../src/app/masuk/actions.ts)):
1. Sistem memvalidasi format ID (`^CR-\d{4,}$`) dan PIN (`^\d{6}$`).
2. Sistem memverifikasi `email` sintetis dan `password::pin` ke Supabase Auth.
3. Sistem mengecek kolom `aktif` dan `role` pada tabel `public.profiles`. Jika akun dinonaktifkan admin, sesi langsung diputus.
4. Pengguna otomatis diarahkan ke halaman kerja utamanya (`roleHome(role)`):
   - `admin` $\rightarrow$ `/admin`
   - `desa` $\rightarrow$ `/desa`
   - `kader` & `bidan` $\rightarrow$ `/kader`
   - `warga` $\rightarrow$ `/anak`

---

## 3. Matriks Hak Akses & Row Level Security (RLS)

Pembatasan akses diterapkan **dua lapis**: di level aplikasi (Server Actions & Server Components) dan di level database PostgreSQL (**Row Level Security**):

| Peran (`role`) | Cakupan Data yang Boleh Dibaca (`SELECT`) | Cakupan Aksi yang Boleh Dilakukan (`INSERT/UPDATE`) |
|---|---|---|
| **`warga`** | Hanya data anak yang memiliki `parent_id = auth.uid()` beserta riwayat pengukurannya. | Menambah pengukuran mandiri untuk anaknya sendiri (`sumber = 'mandiri'`). |
| **`kader`** | Hanya data anak dan warga yang berada di dusun binaannya (`dusun_id = app_dusun()`). | Mendaftarkan anak di dusunnya, input pengukuran posyandu (tunggal & massal), absensi posyandu dusunnya, membalas konsultasi. |
| **`bidan`** | Seluruh data anak dan pengukuran di 20 dusun Desa Candirejo. | Mendaftarkan anak, input pengukuran lintas dusun, membalas konsultasi gizi/kesehatan. |
| **`desa`** | Seluruh data agregat dan rincian anak di 20 dusun untuk pemantauan kelurahan. | Mengelola jadwal posyandu, memantau dusun prioritas intervensi, mengunduh laporan Excel desa. |
| **`admin`** | Seluruh data + tabel `audit_log`. | Membuat akun baru, mereset password/PIN, mengaktifkan/menonaktifkan akun, serta seluruh akses kader/desa. |

> **Keamanan Penulisan Data:** Hak `INSERT`, `UPDATE`, dan `DELETE` langsung dari browser (`anon` dan `authenticated`) dicabut (`REVOKE`). Seluruh perubahan data wajib melewati Server Actions Next.js yang memeriksa sesi `assertUser()`, menghitung ulang Z-score WHO di server, dan mencatat jejak audit ke tabel `public.audit_log`.
