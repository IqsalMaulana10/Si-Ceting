// Membuat / mereset akun ADMIN pertama (atau admin lain) lewat terminal.
// Pakai:  node --env-file=.env.local scripts/create-admin.mjs "Nama Admin"
//         node --env-file=.env.local scripts/create-admin.mjs --reset CR-0001
import { createClient } from "@supabase/supabase-js";
import { randomInt, randomUUID } from "node:crypto";

const DOMAIN = "akun.siceting.id";
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const pw = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const pin = () => String(randomInt(0, 1_000_000)).padStart(6, "0");
const email = (k) => `${k.toLowerCase()}@${DOMAIN}`;
const cred = (p, n) => `${p}::${n}`;

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const args = process.argv.slice(2);
const password = pw();
const pinCode = pin();

if (args[0] === "--reset") {
  const kode = (args[1] ?? "").toUpperCase();
  const { data: p } = await db.from("profiles").select("id,role,nama").eq("kode", kode).maybeSingle();
  if (!p) throw new Error(`Akun ${kode} tidak ditemukan`);
  const { error } = await db.auth.admin.updateUserById(p.id, { password: cred(password, pinCode) });
  if (error) throw error;
  console.log(`\nReset ${p.nama} (${kode})\n  ID: ${kode}\n  Password: ${password}\n  PIN: ${pinCode}\n`);
} else {
  const nama = args.join(" ").trim() || "Admin Si Ceting";
  const { data: u, error: e1 } = await db.auth.admin.createUser({
    email: `pending-${randomUUID()}@${DOMAIN}`,
    password: cred(password, pinCode),
    email_confirm: true,
  });
  if (e1) throw e1;
  const { data: p, error: e2 } = await db
    .from("profiles")
    .insert({ id: u.user.id, nama, role: "admin" })
    .select("kode")
    .single();
  if (e2) {
    await db.auth.admin.deleteUser(u.user.id);
    throw e2;
  }
  const { error: e3 } = await db.auth.admin.updateUserById(u.user.id, { email: email(p.kode) });
  if (e3) {
    await db.auth.admin.deleteUser(u.user.id);
    throw e3;
  }
  console.log(`\nAdmin dibuat: ${nama}\n  ID: ${p.kode}\n  Password: ${password}\n  PIN: ${pinCode}\n`);
}
