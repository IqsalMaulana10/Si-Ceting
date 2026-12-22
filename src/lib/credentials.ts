import "server-only";
import { randomInt } from "node:crypto";

export const EMAIL_DOMAIN = "akun.siceting.id";

/** Akun Supabase memakai email sintetis dari ID unik, mis. CR-0001 -> cr-0001@akun.siceting.id */
export function kodeToEmail(kode: string): string {
  return `${kode.trim().toLowerCase()}@${EMAIL_DOMAIN}`;
}

/** Password + PIN digabung jadi satu kredensial, jadi PIN tidak bisa dilewati. */
export function credential(password: string, pin: string): string {
  return `${password}::${pin}`;
}

/**
 * "Gacha" kredensial yang mudah diingat warga.
 * - Password: satu kata Indonesia sehari-hari + 2 angka, mis. "pisang47".
 *   Huruf kecil semua supaya tidak salah ketik huruf besar/kecil di HP.
 * - PIN: pola "AB AB CD", mis. "474712" (47-47-12), lebih gampang dihafal
 *   daripada 6 angka acak. Tetap 6 digit sesuai PIN_RE.
 * Keduanya tetap digabung jadi `password::pin` saat login, jadi penyerang harus
 * menebak dua-duanya (± 10^8 kombinasi) dan Supabase membatasi percobaan login.
 */
const KATA = [
  "kopi", "susu", "roti", "nasi", "bakso", "soto", "tahu", "tempe", "ikan", "ayam",
  "bebek", "sapi", "kambing", "kucing", "burung", "kelinci", "bunga", "mawar", "melati", "pohon",
  "daun", "buah", "pisang", "jeruk", "apel", "mangga", "jambu", "salak", "nanas", "tomat",
  "cabai", "bayam", "kangkung", "wortel", "jagung", "singkong", "kelapa", "padi", "sawah", "kebun",
  "sungai", "gunung", "bukit", "pantai", "bulan", "bintang", "surya", "hujan", "angin", "awan",
  "pelangi", "rumah", "pintu", "meja", "kursi", "kasur", "bantal", "sepatu", "topi", "buku",
  "pensil", "kapal", "sepeda", "becak", "mobil", "bola", "layang", "boneka", "gitar", "lagu",
  "senyum", "sehat", "kuat", "ceria", "manis", "harum", "segar", "hijau", "merah", "kuning",
  "biru", "putih", "emas", "batu", "pasir", "tanah", "madu", "gula", "garam", "kenari",
];

export function generatePassword(): string {
  const kata = KATA[randomInt(KATA.length)];
  const angka = String(randomInt(10, 100)); // 10-99
  return `${kata}${angka}`;
}

export function generatePin(): string {
  const ab = String(randomInt(0, 100)).padStart(2, "0");
  let cd = String(randomInt(0, 100)).padStart(2, "0");
  while (cd === ab) cd = String(randomInt(0, 100)).padStart(2, "0"); // hindari 474747
  return `${ab}${ab}${cd}`;
}

export const KODE_RE = /^CR-\d{4,}$/i;
export const PIN_RE = /^\d{6}$/;
