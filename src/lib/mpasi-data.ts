export type AgeGroup = "6-8" | "9-11" | "12-23";

export interface IngredientItem {
  idBahan: string;
  nama: string;
  takaran: string;
  harga: number; // Estimasi harga beli eceran di warung desa (Rp)
  dariKebun?: boolean; // Bisa dipetik gratis dari pekarangan / Kebun Gizi
}

export interface Recipe {
  slug: string;
  judul: string;
  subjudul: string;
  ikon: string;
  foto: string; // Path foto di /public/resep (rasio 16:10 disarankan)
  kelompokUsia: AgeGroup[];
  usiaIdealLabel: string;
  estimasiBiaya: number; // Total biaya jika semua beli di warung
  biayaDenganKebun: number; // Biaya jika bahan pekarangan/nasi sudah punya di rumah
  porsi: number;
  waktuMasakMenit: number;
  kaloriKkal: number;
  proteinGram: number;
  zatBesiMg: number;
  tags: string[];
  bahan: IngredientItem[];
  langkah: string[];
  takaranPerUmur: Record<AgeGroup, string>;
  tipsGizi: string;
}

export const AGE_GROUP_INFO: Record<
  AgeGroup,
  { label: string; tekstur: string; frekuensi: string; porsiMangkuk: string }
> = {
  "6-8": {
    label: "6 - 8 Bulan",
    tekstur: "Bubur kental lumat / disaring kawat (tidak tumpah dari sendok)",
    frekuensi: "2 - 3 kali makan utama + 1 - 2 kali selingan + ASI",
    porsiMangkuk: "Mulai 2-3 sdm, naik bertahap hingga ½ mangkuk (125 ml)",
  },
  "9-11": {
    label: "9 - 11 Bulan",
    tekstur: "Nasi tim / cincang halus atau kasar, makanan yang bisa dipegang (finger food)",
    frekuensi: "3 - 4 kali makan utama + 1 - 2 kali selingan + ASI",
    porsiMangkuk: "½ sampai ¾ mangkuk ukuran 250 ml (125 - 175 ml)",
  },
  "12-23": {
    label: "12 - 23 Bulan (1 - 2 Tahun)",
    tekstur: "Makanan keluarga (diiris/dicincang bila perlu)",
    frekuensi: "3 - 4 kali makan utama + 1 - 2 kali selingan + ASI",
    porsiMangkuk: "¾ sampai 1 mangkuk penuh ukuran 250 ml",
  },
};

export const BAHAN_RUMAH_OPTIONS = [
  { id: "beras", label: "Beras / Nasi di rumah", ikon: "🍚" },
  { id: "kelor", label: "Daun Kelor pekarangan", ikon: "🌿" },
  { id: "bayam", label: "Bayam pekarangan", ikon: "🥬" },
  { id: "kangkung", label: "Kangkung ember/kebun", ikon: "🌱" },
  { id: "telur", label: "Telur ayam kampung sendiri", ikon: "🥚" },
  { id: "lele", label: "Ikan Lele ember sendiri", ikon: "🐟" },
];

export const RECIPES: Recipe[] = [
  {
    slug: "bubur-kelor-telur-tempe",
    judul: "MPASI Daun Kelor, Telur & Tempe",
    subjudul: "Kombinasi juara zat besi & protein hewani lokal Candirejo untuk cegah stunting.",
    ikon: "🌿",
    foto: "/resep/bubur-kelor-telur-tempe.jpg",
    kelompokUsia: ["6-8", "9-11", "12-23"],
    usiaIdealLabel: "6 - 23 Bulan",
    estimasiBiaya: 6000,
    biayaDenganKebun: 4000,
    porsi: 2,
    waktuMasakMenit: 20,
    kaloriKkal: 245,
    proteinGram: 11.5,
    zatBesiMg: 3.4,
    tags: ["Protein Hewani", "Kaya Zat Besi", "Pangan Lokal Candirejo"],
    bahan: [
      { idBahan: "beras", nama: "Nasi putih hangat / beras", takaran: "6 sdm nasi (60 gr)", harga: 1000, dariKebun: true },
      { idBahan: "telur", nama: "Telur ayam", takaran: "1 butir (55 gr)", harga: 2500 },
      { idBahan: "tempe", nama: "Tempe kedelai, potong dadu kecil", takaran: "2 potong kecil (25 gr)", harga: 1000 },
      { idBahan: "kelor", nama: "Daun kelor muda segar (petik daunnya saja)", takaran: "1 genggam (20 gr)", harga: 1000, dariKebun: true },
      { idBahan: "minyak", nama: "Minyak kelapa / santan kental / margarin", takaran: "1,5 sdt (7,5 ml)", harga: 500 },
    ],
    langkah: [
      "Didihkan 250 ml air (atau kaldu ayam kampung) di panci kecil bersama nasi, tempe cincang, dan sedikit bawang putih geprek.",
      "Masak dengan api kecil sambil diaduk hingga nasi dan tempe menjadi sangat lunak.",
      "Masukkan daun kelor muda yang sudah dicuci bersih, masak 1-2 menit saja agar warnanya tetap hijau segar dan vitaminnya tidak hilang.",
      "Masukkan kocokan telur ayam sedikit demi sedikit sambil diaduk cepat hingga telur matang sempurna.",
      "Matikan api, tambahkan 1,5 sendok teh minyak kelapa atau santan matang sebagai lemak tambahan. Sesuaikan tekstur dengan umur anak.",
    ],
    takaranPerUmur: {
      "6-8": "Lumatkan di atas saringan kawat hingga menjadi bubur kental halus. Berikan ½ mangkuk (125 ml) per makan.",
      "9-11": "Cincang halus tempe dan daun kelor sebelum dimasak, tidak perlu disaring penuh (tekstur nasi tim lembik). Berikan ½ - ¾ mangkuk.",
      "12-23": "Sajikan sebagai nasi lunak kuah kelor telur orak-arik dan tempe potong kecil. Berikan ¾ - 1 mangkuk penuh.",
    },
    tipsGizi:
      "Daun kelor yang banyak tumbuh di pekarangan Candirejo memiliki kalsium 4x lipat susu dan zat besi 3x lipat bayam. Dipadukan dengan telur, penyerapan gizinya maksimal!",
  },
  {
    slug: "nasi-tim-lele-bayam-santan",
    judul: "Tim Ikan Lele Gurih & Bayam Kebun",
    subjudul: "Protein hewani tinggi asam lemak omega dari budidaya lele ember + sayur bayam segar.",
    ikon: "🐟",
    foto: "/resep/nasi-tim-lele-bayam-santan.jpg",
    kelompokUsia: ["6-8", "9-11", "12-23"],
    usiaIdealLabel: "6 - 23 Bulan",
    estimasiBiaya: 5000,
    biayaDenganKebun: 3000,
    porsi: 2,
    waktuMasakMenit: 25,
    kaloriKkal: 265,
    proteinGram: 13.8,
    zatBesiMg: 2.8,
    tags: ["Protein Hewani", "Naikkan BB Cepat", "Budikdamber"],
    bahan: [
      { idBahan: "beras", nama: "Nasi putih", takaran: "6 sdm (60 gr)", harga: 1000, dariKebun: true },
      { idBahan: "lele", nama: "Daging ikan lele segar (tanpa duri)", takaran: "1 ekor sedang / 60 gr daging", harga: 2000 },
      { idBahan: "bayam", nama: "Daun bayam hijau segar", takaran: "1 genggam (25 gr)", harga: 1000, dariKebun: true },
      { idBahan: "santan", nama: "Santan kental segar + daun salam & jahe geprek", takaran: "3 sdm santan", harga: 1000 },
    ],
    langkah: [
      "Kukus atau rebus ikan lele bersama selembar daun salam dan sedikit jahe geprek agar tidak amis. Setelah matang, suwir-suwir dan pastikan 100% bebas dari duri.",
      "Masak nasi dengan air secukupnya dan santan hingga menjadi bubur/nasi tim yang gurih.",
      "Masukkan daging ikan lele suwir dan daun bayam yang sudah diiris halus.",
      "Aduk rata selama 2 menit hingga bayam layu dan bumbu meresap. Angkat.",
    ],
    takaranPerUmur: {
      "6-8": "Saring dengan saringan kawat hingga halus dan kental. Pastikan tidak ada serat kasar atau duri halus.",
      "9-11": "Cincang daging lele dan bayam, sajikan sebagai nasi tim lembik yang gurih.",
      "12-23": "Ikan lele bisa digoreng dengan sedikit minyak lalu disuwir di atas nasi hangat dengan sayur bayam santan.",
    },
    tipsGizi:
      "Ikan lele mudah dibudidayakan di ember (Budikdamber) di lahan kering Gunungkidul. Kandungan protein dan lemak sehatnya sangat bagus untuk mengejar berat dan tinggi badan anak.",
  },
  {
    slug: "bubur-hati-ayam-bayam-wortel",
    judul: "Bubur Hati Ayam Kampung & Sayur",
    subjudul: "Sumber zat besi tertinggi dengan harga sangat terjangkau untuk cegah anemia & stunting.",
    ikon: "🍲",
    foto: "/resep/bubur-hati-ayam-bayam-wortel.jpg",
    kelompokUsia: ["6-8", "9-11", "12-23"],
    usiaIdealLabel: "6 - 23 Bulan",
    estimasiBiaya: 6000,
    biayaDenganKebun: 4000,
    porsi: 2,
    waktuMasakMenit: 20,
    kaloriKkal: 250,
    proteinGram: 14.2,
    zatBesiMg: 6.5,
    tags: ["Juara Zat Besi", "Protein Hewani", "Cegah Anemia"],
    bahan: [
      { idBahan: "beras", nama: "Nasi putih", takaran: "6 sdm (60 gr)", harga: 1000, dariKebun: true },
      { idBahan: "hati", nama: "Hati ayam segar", takaran: "1,5 pasang (60 gr)", harga: 3000 },
      { idBahan: "bayam", nama: "Daun bayam / daun kelor", takaran: "1 genggam (20 gr)", harga: 1000, dariKebun: true },
      { idBahan: "minyak", nama: "Minyak goreng / minyak ayam", takaran: "1,5 sdt", harga: 1000 },
    ],
    langkah: [
      "Rebus hati ayam dengan irisan jahe dan daun jeruk/salam selama 7 menit hingga matang, buang air rebusan pertama agar tidak bau amis, lalu cincang halus.",
      "Tumis bawang merah dan bawang putih cincang dengan 1,5 sdt minyak hingga harum, masukkan hati ayam cincang.",
      "Tambahkan nasi dan 200 ml air, masak hingga nasi menjadi bubur/tim.",
      "Masukkan irisan bayam atau daun kelor, masak sebentar hingga layu. Sajikan hangat.",
    ],
    takaranPerUmur: {
      "6-8": "Saring dengan saringan kawat. Hati ayam sangat mudah dilumatkan dengan punggung sendok.",
      "9-11": "Cincang kecil hati ayam dan sayur, sajikan tekstur tim kasar.",
      "12-23": "Sajikan hati ayam tumis kecap/bawang bersama nasi hangat dan sayur bening bayam.",
    },
    tipsGizi:
      "Menurut Kemenkes, hati ayam adalah sumber zat besi nomor 1 yang paling murah meriah untuk bayi 6+ bulan. Zat besi sangat krusial untuk perkembangan otak dan pertumbuhan tulang.",
  },
  {
    slug: "perkedel-tahu-telur-kelor",
    judul: "Nugget / Kukusan Tahu Telur Daun Kelor",
    subjudul: "Solusi ampuh anak GTM (susah makan nasi): gurih, lembut, bisa dipegang sendiri oleh anak.",
    ikon: "🥚",
    foto: "/resep/perkedel-tahu-telur-kelor.jpg",
    kelompokUsia: ["9-11", "12-23"],
    usiaIdealLabel: "9 - 23 Bulan (Anti-GTM)",
    estimasiBiaya: 6500,
    biayaDenganKebun: 4500,
    porsi: 3,
    waktuMasakMenit: 20,
    kaloriKkal: 230,
    proteinGram: 12.0,
    zatBesiMg: 2.9,
    tags: ["Solusi Anak GTM", "Finger Food", "Protein Ganda"],
    bahan: [
      { idBahan: "tahu", nama: "Tahu putih, haluskan dengan garpu", takaran: "2 potong sedang (100 gr)", harga: 2000 },
      { idBahan: "telur", nama: "Telur ayam", takaran: "1 butir", harga: 2500 },
      { idBahan: "kelor", nama: "Daun kelor iris tipis-tipis", takaran: "1 genggam", harga: 1000, dariKebun: true },
      { idBahan: "beras", nama: "Nasi lembek / tepung beras", takaran: "3 sdm", harga: 1000, dariKebun: true },
    ],
    langkah: [
      "Lumatkan tahu putih dan nasi hangat di dalam mangkuk menggunakan garpu.",
      "Masukkan 1 butir telur ayam, irisan halus daun kelor, dan bawang putih halus. Aduk rata.",
      "Tuang ke wadah tahan panas yang diolesi sedikit minyak, lalu kukus selama 15 menit hingga padat.",
      "Potong-potong seukuran jari anak. Bisa langsung disajikan hangat atau dipanggang sebentar di wajan dengan sedikit minyak.",
    ],
    takaranPerUmur: {
      "6-8": "Untuk usia 6-8 bulan, ambil kukusan tahu telur kelor yang lembut lalu lumatkan bersama sedikit kuah kaldu hangat.",
      "9-11": "Potong memanjang seukuran jari (finger food) agar anak semangat belajar makan sendiri.",
      "12-23": "Goreng sebentar hingga bagian luarnya kecokelatan gurih, sajikan 3-4 potong sebagai menu utama atau lauk.",
    },
    tipsGizi:
      "Saat anak GTM (tutup mulut lihat bubur/nasi), ubah bentuk makanan menjadi kukusan/perkedel lembut yang bisa dipegang anak. Tetap mengandung karbohidrat, protein hewani, dan sayur kelor!",
  },
  {
    slug: "sup-telur-puyuh-kangkung-tempe",
    judul: "Sup Telur Puyuh, Tempe & Kangkung",
    subjudul: "Menu komplit ramah kantong di bawah 8 ribu untuk makan siang dan sore.",
    ikon: "🥣",
    foto: "/resep/sup-telur-puyuh-kangkung-tempe.jpg",
    kelompokUsia: ["9-11", "12-23"],
    usiaIdealLabel: "9 - 23 Bulan",
    estimasiBiaya: 7500,
    biayaDenganKebun: 5500,
    porsi: 2,
    waktuMasakMenit: 15,
    kaloriKkal: 255,
    proteinGram: 12.6,
    zatBesiMg: 3.1,
    tags: ["Protein Hewani", "Masak 15 Menit", "Menu Keluarga"],
    bahan: [
      { idBahan: "beras", nama: "Nasi putih hangat", takaran: "1 mangkuk kecil", harga: 1000, dariKebun: true },
      { idBahan: "puyuh", nama: "Telur puyuh rebus, kupas", takaran: "6 butir (untuk 2 porsi)", harga: 4000 },
      { idBahan: "tempe", nama: "Tempe potong dadu kecil", takaran: "30 gr", harga: 1000 },
      { idBahan: "kangkung", nama: "Daun kangkung muda (tanpa batang keras)", takaran: "1 genggam", harga: 1000, dariKebun: true },
      { idBahan: "minyak", nama: "Minyak untuk menumis bawang", takaran: "1 sdt", harga: 500 },
    ],
    langkah: [
      "Tumis bawang merah dan bawang putih iris dengan 1 sdt minyak hingga harum.",
      "Tuangkan 250 ml air, masukkan potongan tempe dan telur puyuh rebus.",
      "Setelah mendidih dan tempe empuk, masukkan daun kangkung muda, masak 1-2 menit hingga layu.",
      "Sajikan bersama nasi hangat (atau tim lembik untuk usia 9-11 bulan).",
    ],
    takaranPerUmur: {
      "6-8": "Lumatkan kuning & putih telur puyuh, tempe, nasi, dan daun kangkung bersama kuahnya di saringan kawat.",
      "9-11": "Belah empat telur puyuh dan cincang daun kangkung, sajikan dengan nasi tim lembik.",
      "12-23": "Belah dua telur puyuh agar anak tidak tersedak, sajikan dengan nasi hangat dan kuah sup.",
    },
    tipsGizi:
      "3 butir telur puyuh setara gizinya dengan 1 butir telur ayam, tinggi kolin untuk kecerdasan otak balita. Selalu belah telur puyuh agar anak aman dan tidak tersedak.",
  },
  {
    slug: "bubur-kacang-hijau-ubi-telur",
    judul: "Selingan Padat Gizi: Bubur Kacang Hijau, Ubi & Kuning Telur",
    subjudul: "Camilan sore tinggi kalori dari hasil bumi Gunungkidul agar berat badan anak naik optimal.",
    ikon: "🍠",
    foto: "/resep/bubur-kacang-hijau-ubi-telur.jpg",
    kelompokUsia: ["6-8", "9-11", "12-23"],
    usiaIdealLabel: "6 - 23 Bulan (Selingan Sore)",
    estimasiBiaya: 5000,
    biayaDenganKebun: 4000,
    porsi: 2,
    waktuMasakMenit: 25,
    kaloriKkal: 270,
    proteinGram: 9.5,
    zatBesiMg: 2.6,
    tags: ["Selingan Tinggi Kalori", "Booster BB", "Pangan Lokal"],
    bahan: [
      { idBahan: "kacang_hijau", nama: "Kacang hijau (rendam air hangat 1 jam)", takaran: "3 sdm (40 gr)", harga: 1500 },
      { idBahan: "ubi", nama: "Ubi jalar kuning / ungu kupas, potong kecil", takaran: "1 buah kecil (60 gr)", harga: 1000, dariKebun: true },
      { idBahan: "telur", nama: "Kuning telur ayam (atau 1 butir utuh)", takaran: "1 butir", harga: 2000 },
      { idBahan: "santan", nama: "Santan kental + daun pandan", takaran: "3 sdm", harga: 500 },
    ],
    langkah: [
      "Rebus kacang hijau yang sudah direndam bersama potongan ubi jalar dan daun pandan hingga keduanya empuk dan pecah.",
      "Masukkan santan kental, aduk hingga mendidih.",
      "Ambil sedikit kuah panas, campurkan ke kocokan telur di mangkuk lalu tuang kembali ke panci sambil diaduk cepat (teknik ini membuat bubur menjadi creamy seperti vla dan tidak amis!).",
      "Masak еще 2 menit hingga telur matang sempurna. Rasa manis alami sudah didapat dari ubi jalar.",
    ],
    takaranPerUmur: {
      "6-8": "Saring bubur kacang hijau dan ubi hingga halus lembut.",
      "9-11": "Tekan-tekan ubi dengan sendok hingga lembut bertekstur.",
      "12-23": "Sajikan langsung hangat-hangat sebagai camilan pagi atau sore hari.",
    },
    tipsGizi:
      "Hindari memberi biskuit kemasan tinggi gula atau kerupuk sebagai camilan balita. Ubi jalar dan kacang hijau dengan tambahan telur jauh lebih murah dan cepat menaikkan berat badan!",
  },
  {
    slug: "nugget-lele-kelor",
    judul: "Nugget Lele Kelor Kukus",
    subjudul: "Finger food gurih dari lele dan daun kelor, dikukus tanpa tepung berlebih.",
    ikon: "🐟",
    foto: "/resep/nugget-lele-kelor.jpg",
    kelompokUsia: ["9-11", "12-23"],
    usiaIdealLabel: "9 - 23 Bulan",
    estimasiBiaya: 7700,
    biayaDenganKebun: 7200,
    porsi: 3,
    waktuMasakMenit: 40,
    kaloriKkal: 115,
    proteinGram: 8,
    zatBesiMg: 1,
    tags: ["Protein Hewani", "Finger Food", "Solusi Anak GTM"],
    bahan: [
      { idBahan: "lele", nama: "Daging lele tanpa duri", takaran: "100 gr", harga: 3200 },
      { idBahan: "telur", nama: "Telur ayam", takaran: "1 butir", harga: 2500 },
      { idBahan: "tepung", nama: "Tepung terigu / tepung beras", takaran: "2 sdm (20 gr)", harga: 500 },
      { idBahan: "kelor", nama: "Daun kelor, cincang halus", takaran: "1 genggam kecil (10 gr)", harga: 500, dariKebun: true },
      { idBahan: "bawang", nama: "Bawang putih", takaran: "1 siung", harga: 500 },
      { idBahan: "minyak", nama: "Minyak (jika digoreng)", takaran: "2 sdt", harga: 500 },
    ],
    langkah: [
      "Kukus lele sampai matang, lalu buang semua duri.",
      "Haluskan bersama bawang putih. Campur telur, tepung, dan kelor cincang.",
      "Kukus adonan 20 menit.",
      "Potong-potong. Sajikan langsung atau goreng sebentar dengan sedikit minyak.",
    ],
    takaranPerUmur: {
      "6-8": "Belum disarankan dalam bentuk potongan. Untuk usia ini pilih menu bubur lumat.",
      "9-11": "Potong kecil seukuran jari hasil kukus (tanpa digoreng) agar mudah digenggam. Berikan 2-3 potong bersama nasi tim.",
      "12-23": "Berikan sekitar 1 porsi (⅓ resep). Boleh digoreng sebentar dengan sedikit minyak. Sajikan bersama nasi, sayur, dan buah.",
    },
    tipsGizi:
      "Lele dan telur memberi protein hewani untuk mendukung pertumbuhan. Sajikan bersama nasi, sayur, dan buah. Perkiraan gizi per porsi resep.",
  },
  {
    slug: "bubur-hati-ayam-labu",
    judul: "Bubur Hati Ayam & Labu Kuning",
    subjudul: "Hati ayam kaya zat besi dipadukan labu kuning sumber vitamin A, lembut dan gurih.",
    ikon: "🎃",
    foto: "/resep/bubur-hati-ayam-labu.jpg",
    kelompokUsia: ["6-8", "9-11", "12-23"],
    usiaIdealLabel: "6 - 23 Bulan",
    estimasiBiaya: 4000,
    biayaDenganKebun: 3500,
    porsi: 2,
    waktuMasakMenit: 30,
    kaloriKkal: 120,
    proteinGram: 4.5,
    zatBesiMg: 2,
    tags: ["Juara Zat Besi", "Vitamin A", "Cegah Anemia"],
    bahan: [
      { idBahan: "beras", nama: "Beras", takaran: "3 sdm (30 gr)", harga: 500, dariKebun: true },
      { idBahan: "hati", nama: "Hati ayam", takaran: "1 buah (35 gr)", harga: 1000 },
      { idBahan: "labu", nama: "Labu kuning", takaran: "50 gr", harga: 1000 },
      { idBahan: "santan", nama: "Santan", takaran: "2 sdm", harga: 500 },
      { idBahan: "bumbu", nama: "Bawang dan daun salam", takaran: "secukupnya", harga: 1000 },
    ],
    langkah: [
      "Masak beras dengan ±350 ml air sampai setengah lunak.",
      "Masukkan hati, labu, bawang, dan salam.",
      "Masak sampai hati matang sempurna dan beras lunak. Tambah air bila perlu.",
      "Buang salam, lumatkan, tambahkan santan, lalu didihkan sebentar.",
    ],
    takaranPerUmur: {
      "6-8": "Lumatkan halus (saring bila perlu). Mulai 2-3 sdm, naik bertahap hingga ½ mangkuk (125 ml).",
      "9-11": "Lumatkan kasar atau cincang halus. Berikan ½ - ¾ mangkuk (125 - 175 ml).",
      "12-23": "Sajikan sebagai bubur atau nasi lembik dengan potongan kecil. Berikan ¾ - 1 mangkuk.",
    },
    tipsGizi:
      "Hati ayam kaya zat besi dan vitamin A, labu menambah vitamin A. Berikan cukup 1-2 kali seminggu. Perkiraan gizi per porsi resep.",
  },
  {
    slug: "nasi-tim-ikan-kembung",
    judul: "Tim Ikan Kembung Tomat",
    subjudul: "Nasi tim dengan ikan kembung, tomat, dan bayam: sumber omega-3 yang terjangkau.",
    ikon: "🍅",
    foto: "/resep/nasi-tim-ikan-kembung.jpg",
    kelompokUsia: ["6-8", "9-11", "12-23"],
    usiaIdealLabel: "6 - 23 Bulan",
    estimasiBiaya: 6000,
    biayaDenganKebun: 4000,
    porsi: 2,
    waktuMasakMenit: 35,
    kaloriKkal: 115,
    proteinGram: 7,
    zatBesiMg: 1,
    tags: ["Protein Hewani", "Omega-3", "Menu Keluarga"],
    bahan: [
      { idBahan: "kembung", nama: "Daging ikan kembung (tanpa duri)", takaran: "50 gr", harga: 2000 },
      { idBahan: "beras", nama: "Nasi putih", takaran: "4 sdm (60 gr)", harga: 1000, dariKebun: true },
      { idBahan: "tomat", nama: "Tomat", takaran: "½ buah", harga: 1000 },
      { idBahan: "bayam", nama: "Bayam", takaran: "20 gr", harga: 1000, dariKebun: true },
      { idBahan: "bumbu", nama: "Bawang dan jahe", takaran: "secukupnya", harga: 500 },
      { idBahan: "minyak", nama: "Minyak", takaran: "1 sdt", harga: 500 },
    ],
    langkah: [
      "Bersihkan ikan dan buang semua duri.",
      "Tumis bawang dan jahe, masukkan ikan serta tomat sampai matang.",
      "Campur dengan nasi, bayam, dan ±150 ml air.",
      "Tim 20 menit, lalu sesuaikan teksturnya.",
    ],
    takaranPerUmur: {
      "6-8": "Lumatkan atau saring hingga halus. Mulai 2-3 sdm, naik bertahap hingga ½ mangkuk (125 ml).",
      "9-11": "Cincang halus, tekstur nasi tim lembik. Berikan ½ - ¾ mangkuk.",
      "12-23": "Sajikan sebagai nasi tim dengan ikan suwir. Berikan ¾ - 1 mangkuk.",
    },
    tipsGizi:
      "Ikan kembung memberi protein hewani dan lemak omega-3 untuk tumbuh kembang. Pastikan semua duri sudah dibuang. Perkiraan gizi per porsi resep.",
  },
  {
    slug: "dadar-tempe-telur-kelor",
    judul: "Dadar Tempe Telur Kelor",
    subjudul: "Satu lauk murah yang melengkapi protein nabati dan hewani, tinggi zat besi dari kelor.",
    ikon: "🍳",
    foto: "/resep/dadar-tempe-telur-kelor.jpg",
    kelompokUsia: ["9-11", "12-23"],
    usiaIdealLabel: "9 - 23 Bulan",
    estimasiBiaya: 5000,
    biayaDenganKebun: 4500,
    porsi: 2,
    waktuMasakMenit: 15,
    kaloriKkal: 120,
    proteinGram: 8,
    zatBesiMg: 1.7,
    tags: ["Protein Ganda", "Lauk Murah", "Masak 15 Menit"],
    bahan: [
      { idBahan: "tempe", nama: "Tempe", takaran: "50 gr", harga: 1000 },
      { idBahan: "telur", nama: "Telur ayam", takaran: "1 butir", harga: 2500 },
      { idBahan: "kelor", nama: "Daun kelor", takaran: "1 genggam kecil (10 gr)", harga: 500, dariKebun: true },
      { idBahan: "bawang", nama: "Bawang", takaran: "secukupnya", harga: 500 },
      { idBahan: "minyak", nama: "Minyak", takaran: "1 sdt", harga: 500 },
    ],
    langkah: [
      "Kukus tempe, lalu lumatkan.",
      "Campur dengan telur, kelor, dan irisan bawang.",
      "Dadar dengan api kecil sampai bagian tengah matang.",
    ],
    takaranPerUmur: {
      "6-8": "Belum disarankan dalam bentuk dadar. Bahan yang sama bisa dilumatkan ke dalam bubur.",
      "9-11": "Potong kecil-kecil atau suwir halus. Berikan 2-3 potong kecil bersama nasi tim.",
      "12-23": "Berikan sekitar ½ porsi dadar bersama nasi, sayur, dan buah.",
    },
    tipsGizi:
      "Telur dan tempe melengkapi protein dalam satu lauk yang murah. Sajikan bersama nasi, sayur, dan buah. Perkiraan gizi per porsi resep.",
  },
  {
    slug: "nori-bayam",
    judul: "Nori Bayam Taburan",
    subjudul: "Cara menarik mengenalkan sayur: taburan bayam kering untuk bubur atau nasi.",
    ikon: "🥬",
    foto: "/resep/nori-bayam.jpg",
    kelompokUsia: ["9-11", "12-23"],
    usiaIdealLabel: "9 - 23 Bulan",
    estimasiBiaya: 7500,
    biayaDenganKebun: 3500,
    porsi: 5,
    waktuMasakMenit: 45,
    kaloriKkal: 40,
    proteinGram: 2,
    zatBesiMg: 4,
    tags: ["Kenalkan Sayur", "Taburan", "Hemat"],
    bahan: [
      { idBahan: "bayam", nama: "Daun bayam", takaran: "2 ikat kecil", harga: 4000, dariKebun: true },
      { idBahan: "agar", nama: "Agar-agar tawar", takaran: "½ bungkus", harga: 2500 },
      { idBahan: "bawang", nama: "Bawang putih", takaran: "1 siung", harga: 500 },
      { idBahan: "wijen", nama: "Wijen (boleh tanpa)", takaran: "1 sdt", harga: 500 },
    ],
    langkah: [
      "Cuci bayam, rebus 2-3 menit sampai layu, tiriskan dan peras.",
      "Haluskan dengan bawang putih dan ±200 ml air matang.",
      "Masak bersama agar-agar sambil diaduk sampai mendidih.",
      "Ratakan setipis mungkin di nampan beralas plastik tahan panas, taburi wijen.",
      "Jemur 1-2 hari sampai kering, tutup dengan kain tipis. Buang jika lembap, berjamur, atau berbau apek.",
    ],
    takaranPerUmur: {
      "6-8": "Belum disarankan.",
      "9-11": "Remukkan halus, ±1 sdt sebagai taburan pada bubur atau nasi tim.",
      "12-23": "±1-2 sdt remukan di atas nasi. Jangan berikan lembaran lebar.",
    },
    tipsGizi:
      "Nori hanya pelengkap, tetap sajikan bersama lauk hewani seperti telur, ikan, atau hati ayam. Angka gizi (±40 kkal, protein ±2 g, zat besi ±4 mg) adalah hitungan kasar untuk seluruh resep; anak hanya makan sedikit taburan, jadi sumbangan gizinya kecil.",
  },
];
