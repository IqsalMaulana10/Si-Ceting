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

const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // tanpa i l o 0 1 I O

export function generatePassword(length = 8): string {
  let s = "";
  for (let i = 0; i < length; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}

export function generatePin(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export const KODE_RE = /^CR-\d{4,}$/i;
export const PIN_RE = /^\d{6}$/;
