export interface FaqItem {
  id: string;
  kategori: "GTM & Makan" | "Stunting & KMS" | "Olahan Lokal" | "Ibu Hamil & ASI";
  pertanyaan: string;
  jawabanSingkat: string;
  langkahPraktis: string[];
}

export const FAQ_LIST: FaqItem[] = [
  {
    id: "anak-gtm",
    kategori: "GTM & Makan",
    pertanyaan: "Anak susah makan / GTM (Gerakan Tutup Mulut) terus gimana ya Bu?",
    jawabanSingkat:
      "GTM sering terjadi karena anak bosan tekstur bubur, sedang tumbuh gigi, atau terlalu banyak minum susu/camilan manis sebelum jam makan.",
    langkahPraktis: [
      "Terapkan aturan jadwal makan (Feeding Rules): jarak antara makan utama dan camilan 2-3 jam, jangan beri susu/biskuit 1 jam sebelum makan agar anak kenal rasa lapar.",
      "Batasi waktu makan maksimal 30 menit, tanpa paksaan dan tanpa sambil dimarahi.",
      "Ganti bentuk makanan menjadi Finger Food (makanan yang bisa dipegang tangan anak) seperti Kukusan Tahu Telur Daun Kelor atau Perkedel Tempe Lele.",
      "Tambahkan lemak gurih alami seperti santan kental, minyak kelapa, atau kaldu ayam kampung agar MPASI harum dan tidak hambar.",
    ],
  },
  {
    id: "olah-kelor",
    kategori: "Olahan Lokal",
    pertanyaan: "Bagaimana cara memasak daun kelor untuk MPASI agar tidak pahit dan tidak bau langu?",
    jawabanSingkat:
      "Kuncinya adalah memilih pucuk daun kelor yang masih muda dan memasaknya sebentar saja (1-2 menit terakhir) bersama kuah santan atau bawang putih.",
    langkahPraktis: [
      "Pilih daun kelor yang masih muda (3-5 tangkai dari pucuk atas), serut daunnya dan buang tangkai/rantingnya karena tangkai yang membuat pahit dan keras.",
      "Masukkan daun kelor di tahap paling akhir saat bubur/sup sudah mendidih, masak cukup 1-2 menit saja lalu matikan api.",
      "Padukan dengan telur kocok, sedikit santan, dan tumisan bawang putih agar aromanya gurih sedap dan disukai balita.",
    ],
  },
  {
    id: "tanpa-blender",
    kategori: "Olahan Lokal",
    pertanyaan: "Di rumah tidak punya blender, bagaimana cara membuat MPASI lumat untuk bayi 6-8 bulan?",
    jawabanSingkat:
      "Sangat bisa! Bahkan rekomendasi IDAI & Kemenkes lebih menyarankan menggunakan saringan kawat daripada blender.",
    langkahPraktis: [
      "Masak nasi, protein hewani (hati ayam/lele/telur), dan sayur hingga benar-benar lunak.",
      "Taruh di atas saringan kawat (saringan teh/santan dari besi yang bersih), lalu tekan-tekan dengan punggung sendok makan.",
      "Ambil hasil lumatan yang menempel di bagian bawah saringan kawat! Teksturnya kental sempurna (tidak terlalu encer berair seperti diblender) sehingga kalorinya tetap padat.",
    ],
  },
  {
    id: "beda-stunting",
    kategori: "Stunting & KMS",
    pertanyaan: "Apa bedanya anak pendek keturunan biasa dengan anak stunting?",
    jawabanSingkat:
      "Stunting bukan sekadar pendek keturunan, melainkan gagal tumbuh akibat kekurangan gizi kronis (terutama protein hewani) dan infeksi berulang di 1000 Hari Pertama Kehidupan.",
    langkahPraktis: [
      "Cek di menu 'Cek Anak' Si Ceting: jika Z-score Tinggi Badan menurut Umur (TB/U) di bawah -2 SD, atau garis pertumbuhan mendatar/turun tidak mengikuti pita KMS, itu tanda bahaya.",
      "Sebelum usia 2 tahun (24 bulan), tinggi badan anak sangat ditentukan oleh kecukupan gizi & kesehatan, bukan semata-mata tinggi orang tua.",
      "Kabar baiknya: jika terdeteksi dini (status Waspada atau Stunting di bawah 2 tahun), masih sangat bisa dikejar dengan pemberian protein hewani setiap kali makan (telur, ikan, hati ayam) dan konsultasi ke Bidan/Puskesmas!",
    ],
  },
  {
    id: "protein-hewani",
    kategori: "GTM & Makan",
    pertanyaan: "Kenapa MPASI anak harus selalu ada telur / ikan lele / hati ayam, tidak cukup sayur dan tahu tempe saja?",
    jawabanSingkat:
      "Protein hewani mengandung asam amino esensial lengkap yang tidak dimiliki sayur/tahu-tempe untuk memacu hormon pertumbuhan tulang dan otak anak.",
    langkahPraktis: [
      "Tahu, tempe, dan daun kelor tetap sangat bagus sebagai pendamping, tetapi setiap porsi makan anak WAJIB ada minimal 1 protein hewani.",
      "Pilihan protein hewani murah meriah di Candirejo: 1 butir telur ayam (Rp 2.500), hati ayam (Rp 2.000/pasang), ikan lele budidaya ember, atau 3 butir telur puyuh.",
      "Penelitian menunjukkan anak yang makan 1 butir telur setiap hari risikonya terkena stunting turun drastis!",
    ],
  },
  {
    id: "ibu-hamil-kek",
    kategori: "Ibu Hamil & ASI",
    pertanyaan: "Bagaimana mencegah anak stunting sejak masih di dalam kandungan (Ibu Hamil)?",
    jawabanSingkat:
      "Pencegahan stunting dimulai sejak masa kehamilan dengan rutin minum Tablet Tambah Darah (TTD) dan makan ekstra 1 porsi protein hewani setiap hari.",
    langkahPraktis: [
      "Minum Tablet Tambah Darah (TTD) dari Bidan Desa minimal 90 tablet selama kehamilan (diminum malam hari dengan air putih/jeruk, jangan dengan teh/kopi).",
      "Ibu hamil butuh tambahan porsi makan bergizi (telur, ikan, sayur kelor/bayam) agar lingkar lengan atas (LiLA) ≥ 23,5 cm dan bayi lahir tidak BBLR (Berat Badan Lahir Rendah).",
      "Berikan ASI Eksklusif selama 6 bulan pertama, lalu lanjutkan ASI + MPASI adekuat hingga 2 tahun.",
    ],
  },
];
