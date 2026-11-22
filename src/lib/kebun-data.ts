export interface GardenPlantGuide {
  id: string;
  nama: string;
  ikon: string;
  mediaTanam: string;
  durasiPanenHari: number;
  kebutuhanAir: string;
  manfaatGizi: string;
  alatBahan: string[];
  langkahTanam: string[];
  tipsMusimKering: string;
  checklistPerawatan: string[];
}

export const GARDEN_GUIDES: GardenPlantGuide[] = [
  {
    id: "kelor",
    nama: "Pohon Kelor Pekarangan (Stek Batang)",
    ikon: "🌿",
    mediaTanam: "Sudut pekarangan / pagar hidup / pot ember besar",
    durasiPanenHari: 30,
    kebutuhanAir: "Sangat hemat air (Tahan kemarau karst Gunungkidul)",
    manfaatGizi: "Daunnya kaya zat besi (3x bayam), kalsium (4x susu), dan protein nabati.",
    alatBahan: [
      "Batang pohon kelor tua (panjang 50-100 cm, diameter minimal 3 cm) dari tetangga/desa",
      "Tanah pekarangan + 1 ember pupuk kandang kambing/sapi yang sudah matang",
    ],
    langkahTanam: [
      "Potong miring ujung bawah batang stek kelor, diamkan di tempat teduh 1 hari agar getahnya kering.",
      "Gali lubang sedalam 25-30 cm di sudut pekarangan atau gunakan ember cat bekas ukuran 25 kg yang dilubangi bawahnya.",
      "Campurkan tanah dengan pupuk kandang, tancapkan batang kelor lalu padatkan tanah di sekelilingnya.",
      "Siram secukupnya di minggu pertama. Setelah tunas daun tumbuh lebat, pangkas pucuknya rutin agar pohon pendek dan rimbun (mudah dipetik ibu).",
    ],
    tipsMusimKering:
      "Kelor adalah tanaman paling tangguh di lahan kering Semanu. Cukup siram dengan air bekas cucian beras 2-3 hari sekali.",
    checklistPerawatan: [
      "Siapkan batang stek kelor & lubang tanam",
      "Tunas baru mulai muncul (Hari ke-7 s/d 10)",
      "Pangkas pucuk pertama agar bercabang rimbun",
      "Panen daun kelor muda untuk MPASI!",
    ],
  },
  {
    id: "budikdamber",
    nama: "Budikdamber: Lele & Kangkung dalam 1 Ember",
    ikon: "🐟",
    mediaTanam: "Ember 60-80 liter + gelas plastik bekas di bibir ember",
    durasiPanenHari: 21,
    kebutuhanAir: "Hemat air! Air ember tidak dibuang, kotoran lele jadi pupuk kangkung",
    manfaatGizi: "Double gizi: panen sayur kangkung tiap 14-21 hari & ikan lele tinggi protein hewani dalam 60 hari.",
    alatBahan: [
      "1 ember besar (60-80 liter)",
      "30-40 ekor bibit ikan lele ukuran 7-9 cm",
      "8-10 gelas plastik bekas air mineral (lubangi bawah & sampingnya dengan paku panas)",
      "Kawat bendrat untuk menggantung gelas di pinggir ember",
      "Batang kangkung sisa dapur yang masih ada akarnya + arang kayu",
    ],
    langkahTanam: [
      "Isi ember dengan air setinggi ¾ bagian, diamkan 2 hari agar suhu stabil, lalu masukkan bibit lele.",
      "Isi gelas plastik dengan pecahan arang kayu, masukkan 3-4 batang bawah kangkung berakar ke tiap gelas.",
      "Kaitkan gelas di sekeliling bibir ember menggunakan kawat sehingga bagian bawah gelas terendam air 1-2 cm.",
      "Beri pakan lele 2 kali sehari. Saat panen kangkung, potong batangnya dan sisakan pangkalnya agar tumbuh tunas baru lagi!",
    ],
    tipsMusimKering:
      "Saat menguras sedikit air bawah ember (2 minggu sekali), gunakan air keruh tersebut untuk menyiram tanaman pekarangan karena sangat subur!",
    checklistPerawatan: [
      "Siapkan ember, kawat, gelas arang & bibit kangkung",
      "Tebar bibit lele setelah air diendapkan 2 hari",
      "Panen kangkung pertama (Hari ke-18 s/d 21)",
      "Panen ikan lele segar untuk gizi keluarga (Hari ke-60)",
    ],
  },
  {
    id: "bayam",
    nama: "Bayam Cabut & Bayam Brazil di Polybag / Besek",
    ikon: "🥬",
    mediaTanam: "Polybag, ember pecah, atau karung bekas",
    durasiPanenHari: 25,
    kebutuhanAir: "Sedang (Siram sore hari dengan air cucian beras)",
    manfaatGizi: "Tinggi asam folat, zat besi, dan vitamin A untuk ibu hamil & MPASI bayi 6+ bulan.",
    alatBahan: [
      "Benih bayam cabut (atau stek pucuk bayam brazil dari kader posyandu)",
      "Media tanam: tanah + pupuk kandang (1:1) di dalam polybag/ember bekas",
    ],
    langkahTanam: [
      "Untuk Bayam Brazil: cukup tancapkan batang panjang 10 cm ke tanah lembap di polybag, dalam 2 minggu sudah rimbun.",
      "Untuk Bayam Cabut: taburkan benih bayam merata di permukaan tanah polybag, tutup tipis dengan tanah ayak.",
      "Letakkan di tempat yang terkena sinar matahari pagi.",
      "Setelah 25 hari, panen daunnya dengan cara memetik pucuk daun atas agar tunas bawah terus tumbuh.",
    ],
    tipsMusimKering:
      "Tutup permukaan tanah polybag dengan daun kering (mulsa) agar air siraman tidak cepat menguap saat siang terik.",
    checklistPerawatan: [
      "Campur tanah & pupuk kandang di polybag",
      "Semai benih / tancapkan stek bayam brazil",
      "Beri mulsa daun kering agar tanah tetap lembap",
      "Panen daun bayam segar untuk bubur/tim anak!",
    ],
  },
  {
    id: "kangkung-ember",
    nama: "Kangkung Darat Cepat Panen di Ember Bekas",
    ikon: "🌱",
    mediaTanam: "Ember cat/cucian bekas yang bocor atau polybag",
    durasiPanenHari: 21,
    kebutuhanAir: "Sedang (Tumbuh sangat cepat)",
    manfaatGizi: "Sumber serat lembut, vitamin A, vitamin C, dan zat besi.",
    alatBahan: [
      "Benih kangkung darat (atau batang bawah kangkung beli di warung)",
      "Ember bekas diisi tanah + kompos kandang",
    ],
    langkahTanam: [
      "Buat lubang-lubang kecil sedalam 2 cm di tanah ember dengan jari, masukkan 2-3 butir benih kangkung per lubang.",
      "Tutup tipis dengan tanah dan siram perlahan.",
      "Dalam 3-4 hari tunas kangkung sudah berdiri tegak.",
      "Saat umur 21 hari, potong batang kangkung 3 cm di atas tanah (jangan dicabut akarnya) agar bisa dipanen ulang 3-4 kali!",
    ],
    tipsMusimKering:
      "Letakkan ember di dekat keran dapur atau tempat cuci piring agar mudah disiram dengan air bilasan sayur/beras.",
    checklistPerawatan: [
      "Tanam benih/akar kangkung di ember tanah",
      "Tunas muncul merata (Hari ke-4)",
      "Pupuk dengan air cucian beras (Hari ke-10)",
      "Panen potong (bisa tumbuh lagi untuk panen ke-2)!",
    ],
  },
];
