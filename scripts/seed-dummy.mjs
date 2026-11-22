// Script seed data dummy realistis Desa Candirejo
// Menghasilkan akun:
// 1. Perangkat Desa (CR-0002)
// 2. Kader Pucangsari (CR-0003)
// 3. Warga / Ibu Balita (CR-0004)
// Serta puluhan balita dan riwayat pengukuran antropometri WHO.

import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import rawWho from "../src/lib/who/who-tables.json" with { type: "json" };

const DOMAIN = "akun.siceting.id";
const cred = (p, n) => `${p}::${n}`;

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

console.log("=== Mulai Seeding Data Desa Candirejo ===");

// 1. Ambil dusun
const { data: dusuns } = await db.from("dusun").select("id,nama").order("id");
if (!dusuns || dusuns.length === 0) {
  throw new Error("Tabel dusun kosong. Pastikan migrasi sql sudah dijalankan.");
}
const dusunMap = new Map(dusuns.map((d) => [d.nama, d.id]));

// Helper buat akun
async function createCustomUser(nama, role, dusunId, password, pin) {
  const { data: u, error: e1 } = await db.auth.admin.createUser({
    email: `temp-${randomUUID()}@${DOMAIN}`,
    password: cred(password, pin),
    email_confirm: true,
  });
  if (e1) throw e1;

  const { data: p, error: e2 } = await db
    .from("profiles")
    .insert({ id: u.user.id, nama, role, dusun_id: dusunId })
    .select("kode,id")
    .single();
  if (e2) {
    await db.auth.admin.deleteUser(u.user.id);
    throw e2;
  }

  await db.auth.admin.updateUserById(u.user.id, {
    email: `${p.kode.toLowerCase()}@${DOMAIN}`,
  });
  return { id: p.id, kode: p.kode, nama, role, password, pin };
}

// 2. Buat akun peran
console.log("Membuat akun percontohan...");
const akunDesa = await createCustomUser(
  "Pak Lurah Candirejo",
  "desa",
  null,
  "Desa1234",
  "123456"
);
const akunKaderPucang = await createCustomUser(
  "Ibu Sri Lestari (Kader Pucangsari)",
  "kader",
  dusunMap.get("Pucangsari"),
  "Kader123",
  "654321"
);
const akunWarga = await createCustomUser(
  "Ibu Siti Aminah (Warga)",
  "warga",
  dusunMap.get("Pucangsari"),
  "Warga123",
  "112233"
);

console.log(`Akun Desa:   ID: ${akunDesa.kode} | Pass: ${akunDesa.password} | PIN: ${akunDesa.pin}`);
console.log(`Akun Kader:  ID: ${akunKaderPucang.kode} | Pass: ${akunKaderPucang.password} | PIN: ${akunKaderPucang.pin}`);
console.log(`Akun Warga:  ID: ${akunWarga.kode} | Pass: ${akunWarga.password} | PIN: ${akunWarga.pin}`);

// 3. Tambah data anak balita
const dummyAnak = [
  // Anak Ibu Siti Aminah (Pucangsari)
  {
    nama: "Muhammad Rizky Pratama",
    jk: "L",
    lahir: "2024-05-10",
    dusun: "Pucangsari",
    rt: "02",
    rw: "01",
    nama_ibu: "Siti Aminah",
    parent_id: akunWarga.id,
    measures: [
      { tgl: "2025-03-10", bln: 10, bb: 9.0, tb: 73.2, status: "normal", z: -0.2 },
      { tgl: "2025-04-10", bln: 11, bb: 9.4, tb: 74.8, status: "normal", z: -0.1 },
      { tgl: "2025-05-10", bln: 12, bb: 9.7, tb: 76.0, status: "normal", z: 0.1 },
    ],
  },
  // Pucangsari - anak lainnya
  {
    nama: "Anisa Rahmawati",
    jk: "P",
    lahir: "2024-01-15",
    dusun: "Pucangsari",
    rt: "01",
    rw: "01",
    nama_ibu: "Sumarni",
    measures: [
      { tgl: "2025-03-15", bln: 14, bb: 7.8, tb: 71.5, status: "waspada", z: -1.6 },
      { tgl: "2025-04-15", bln: 15, bb: 8.0, tb: 72.4, status: "waspada", z: -1.8 },
      { tgl: "2025-05-15", bln: 16, bb: 8.1, tb: 73.0, status: "stunting", z: -2.1 },
    ],
  },
  {
    nama: "Bagas Setiawan",
    jk: "L",
    lahir: "2023-08-20",
    dusun: "Pucangsari",
    rt: "03",
    rw: "02",
    nama_ibu: "Wahyuni",
    measures: [
      { tgl: "2025-04-20", bln: 20, bb: 11.2, tb: 84.5, status: "normal", z: 0.2 },
      { tgl: "2025-05-20", bln: 21, bb: 11.4, tb: 85.5, status: "normal", z: 0.3 },
    ],
  },
  {
    nama: "Alya Zahra",
    jk: "P",
    lahir: "2024-08-01",
    dusun: "Pucangsari",
    rt: "04",
    rw: "02",
    nama_ibu: "Tri Astuti",
    measures: [
      { tgl: "2025-05-01", bln: 9, bb: 8.2, tb: 70.1, status: "normal", z: 0.0 },
    ],
  },
  // Dusun Sogo
  {
    nama: "Dimas Anggara",
    jk: "L",
    lahir: "2023-11-12",
    dusun: "Sogo",
    rt: "01",
    rw: "01",
    nama_ibu: "Partini",
    measures: [
      { tgl: "2025-04-12", bln: 17, bb: 8.5, tb: 75.0, status: "stunting", z: -2.4 },
      { tgl: "2025-05-12", bln: 18, bb: 8.8, tb: 76.1, status: "stunting", z: -2.3 },
    ],
  },
  {
    nama: "Cantika Putri",
    jk: "P",
    lahir: "2024-03-05",
    dusun: "Sogo",
    rt: "02",
    rw: "01",
    nama_ibu: "Endang",
    measures: [
      { tgl: "2025-05-05", bln: 14, bb: 9.2, tb: 76.8, status: "normal", z: 0.1 },
    ],
  },
  // Dusun Cuwelo Lor (Prevalensi agak tinggi untuk contoh)
  {
    nama: "Fajar Nugroho",
    jk: "L",
    lahir: "2023-05-18",
    dusun: "Cuwelo Lor",
    rt: "01",
    rw: "01",
    nama_ibu: "Suprihatin",
    measures: [
      { tgl: "2025-05-18", bln: 24, bb: 9.8, tb: 78.5, status: "stunting_berat", z: -3.1 },
    ],
  },
  {
    nama: "Hafiz Maulana",
    jk: "L",
    lahir: "2024-02-22",
    dusun: "Cuwelo Lor",
    rt: "02",
    rw: "01",
    nama_ibu: "Rina",
    measures: [
      { tgl: "2025-05-22", bln: 15, bb: 8.7, tb: 75.2, status: "stunting", z: -2.2 },
    ],
  },
  {
    nama: "Kirana Dewi",
    jk: "P",
    lahir: "2024-06-10",
    dusun: "Cuwelo Lor",
    rt: "03",
    rw: "02",
    nama_ibu: "Yuliana",
    measures: [
      { tgl: "2025-05-10", bln: 11, bb: 8.6, tb: 73.0, status: "normal", z: 0.1 },
    ],
  },
  // Dusun Gebang
  {
    nama: "Naufal Alfarizi",
    jk: "L",
    lahir: "2023-12-01",
    dusun: "Gebang",
    rt: "01",
    rw: "01",
    nama_ibu: "Siti Maryam",
    measures: [
      { tgl: "2025-05-01", bln: 17, bb: 10.2, tb: 81.5, status: "normal", z: 0.2 },
    ],
  },
  {
    nama: "Zulfa Safitri",
    jk: "P",
    lahir: "2024-04-14",
    dusun: "Gebang",
    rt: "02",
    rw: "01",
    nama_ibu: "Pujiastuti",
    measures: [
      { tgl: "2025-05-14", bln: 13, bb: 8.2, tb: 72.8, status: "waspada", z: -1.7 },
    ],
  },
  // Dusun Kropak
  {
    nama: "Rian Aditya",
    jk: "L",
    lahir: "2024-07-25",
    dusun: "Kropak",
    rt: "01",
    rw: "01",
    nama_ibu: "Wartini",
    measures: [
      { tgl: "2025-05-25", bln: 10, bb: 9.3, tb: 74.0, status: "normal", z: 0.2 },
    ],
  },
  {
    nama: "Tiara Kasih",
    jk: "P",
    lahir: "2023-09-09",
    dusun: "Kropak",
    rt: "02",
    rw: "02",
    nama_ibu: "Sutini",
    measures: [
      { tgl: "2025-05-09", bln: 20, bb: 9.1, tb: 77.8, status: "stunting", z: -2.3 },
    ],
  },
];

console.log("Memasukkan data anak & riwayat pengukuran...");
for (const a of dummyAnak) {
  const dId = dusunMap.get(a.dusun);
  const { data: child, error: ec } = await db
    .from("children")
    .insert({
      nama: a.nama,
      jenis_kelamin: a.jk,
      tanggal_lahir: a.lahir,
      dusun_id: dId,
      rt: a.rt,
      rw: a.rw,
      nama_ibu: a.nama_ibu,
      parent_id: a.parent_id || null,
      created_by: akunDesa.id,
    })
    .select("id")
    .single();

  if (ec) {
    console.error("Gagal tambah anak:", a.nama, ec.message);
    continue;
  }

  for (const m of a.measures) {
    const { error: em } = await db.from("measurements").insert({
      child_id: child.id,
      tanggal_ukur: m.tgl,
      umur_bulan: m.bln,
      berat_kg: m.bb,
      tinggi_cm: m.tb,
      cara_ukur: m.bln < 24 ? "berbaring" : "berdiri",
      z_tbu: m.z,
      z_bbu: 0.0,
      z_bbtb: 0.0,
      kategori_tbu: m.status === "normal" ? "normal" : m.status === "stunting_berat" ? "sangat_pendek" : "pendek",
      kategori_bbu: "normal",
      kategori_bbtb: "gizi_baik",
      status: m.status,
      sumber: "posyandu",
      diinput_oleh: akunKaderPucang.id,
    });
    if (em) console.error("Gagal tambah ukur:", em.message);
  }
}

console.log("=== Seeding Selesai Sukses! ===");
