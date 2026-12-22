import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import type { Role } from "@/lib/auth-shared";
export { ROLE_LABEL, type Role } from "@/lib/auth-shared";

export interface CurrentUser {
  id: string;
  kode: string;
  nama: string;
  role: Role;
  dusunId: number | null;
}

/** Pengguna yang sedang login (null jika belum login atau akun dinonaktifkan). */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: p } = await supabase
    .from("profiles")
    .select("id,kode,nama,role,dusun_id,aktif")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (!p || !p.aktif) return null;
  return { id: p.id, kode: p.kode, nama: p.nama, role: p.role as Role, dusunId: p.dusun_id };
});

export function roleHome(role: Role): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "desa":
      return "/desa";
    case "kader":
    case "bidan":
      return "/kader";
    default:
      return "/anak";
  }
}

/** Wajib login (dan, jika diberikan, wajib salah satu peran). Jika tidak, dialihkan. */
export async function requireUser(roles?: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  if (roles && !roles.includes(user.role)) redirect(roleHome(user.role));
  return user;
}

/** Untuk Server Action: kembalikan pengguna atau lempar error (bukan redirect). */
export async function assertUser(roles?: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Sesi berakhir. Silakan masuk lagi.");
  if (roles && !roles.includes(user.role)) throw new Error("Anda tidak punya akses untuk aksi ini.");
  return user;
}

export const STAFF: Role[] = ["kader", "bidan", "admin"];


