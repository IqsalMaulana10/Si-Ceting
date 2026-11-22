"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { credential, kodeToEmail, KODE_RE, PIN_RE } from "@/lib/credentials";
import { roleHome, type Role } from "@/lib/auth";

export interface LoginState {
  error?: string;
}

const GAGAL = "ID, password, atau PIN salah. Hubungi admin desa jika lupa.";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const password = String(formData.get("password") ?? "");
  const pin = String(formData.get("pin") ?? "").trim();

  if (!KODE_RE.test(kode)) return { error: "Format ID tidak sesuai. Contoh: CR-0001" };
  if (!PIN_RE.test(pin)) return { error: "PIN harus 6 angka." };
  if (!password) return { error: "Password belum diisi." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: kodeToEmail(kode),
    password: credential(password, pin),
  });
  if (error || !data.user) return { error: GAGAL };

  const { data: profile } = await createAdminClient()
    .from("profiles")
    .select("role,aktif")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile || !profile.aktif) {
    await supabase.auth.signOut();
    return { error: "Akun tidak aktif. Hubungi admin desa." };
  }

  redirect(roleHome(profile.role as Role));
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/masuk");
}
