import "server-only";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  credential,
  EMAIL_DOMAIN,
  generatePassword,
  generatePin,
  kodeToEmail,
} from "@/lib/credentials";
import type { Role } from "@/lib/auth";

export interface NewAccount {
  kode: string;
  password: string;
  pin: string;
}

export interface CreateAccountInput {
  nama: string;
  role: Role;
  dusunId: number | null;
  noHp?: string;
}

/** Membuat akun baru: ID unik (dari database), password acak, dan PIN acak. */
export async function createAccount(input: CreateAccountInput): Promise<NewAccount> {
  const admin = createAdminClient();
  const password = generatePassword();
  const pin = generatePin();

  // 1) akun login dengan email sementara (ID unik baru ada setelah profil dibuat)
  const { data: created, error: e1 } = await admin.auth.admin.createUser({
    email: `pending-${randomUUID()}@${EMAIL_DOMAIN}`,
    password: credential(password, pin),
    email_confirm: true,
  });
  if (e1 || !created.user) throw new Error(`Gagal membuat akun login: ${e1?.message ?? "tidak diketahui"}`);
  const uid = created.user.id;

  // 2) profil (ID unik CR-xxxx dibuat otomatis oleh database)
  const { data: profile, error: e2 } = await admin
    .from("profiles")
    .insert({
      id: uid,
      nama: input.nama,
      role: input.role,
      dusun_id: input.dusunId,
      no_hp: input.noHp || null,
    })
    .select("kode")
    .single();
  if (e2 || !profile) {
    await admin.auth.admin.deleteUser(uid);
    throw new Error(`Gagal menyimpan profil: ${e2?.message ?? "tidak diketahui"}`);
  }

  // 3) pasang email final berdasarkan ID unik
  const { error: e3 } = await admin.auth.admin.updateUserById(uid, { email: kodeToEmail(profile.kode) });
  if (e3) {
    await admin.auth.admin.deleteUser(uid); // profil ikut terhapus (cascade)
    throw new Error(`Gagal menyelesaikan akun: ${e3.message}`);
  }

  return { kode: profile.kode, password, pin };
}

/** Membuat password dan PIN baru untuk akun yang sudah ada. */
export async function resetCredentials(userId: string): Promise<NewAccount> {
  const admin = createAdminClient();
  const { data: profile, error } = await admin.from("profiles").select("kode").eq("id", userId).maybeSingle();
  if (error || !profile) throw new Error("Akun tidak ditemukan.");
  const password = generatePassword();
  const pin = generatePin();
  const { error: e2 } = await admin.auth.admin.updateUserById(userId, {
    password: credential(password, pin),
  });
  if (e2) throw new Error(`Gagal mereset: ${e2.message}`);
  return { kode: profile.kode, password, pin };
}

export async function audit(actor: string, aksi: string, target?: string, detail?: Record<string, unknown>) {
  await createAdminClient().from("audit_log").insert({ actor, aksi, target: target ?? null, detail: detail ?? null });
}
