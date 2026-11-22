"use server";

import { revalidatePath } from "next/cache";
import { assertUser, type Role } from "@/lib/auth";
import { audit, createAccount, resetCredentials, type NewAccount } from "@/lib/accounts";
import { createAdminClient } from "@/lib/supabase/admin";

export interface AkunState {
  error?: string;
  ok?: NewAccount & { nama: string; role: Role };
}

const ROLES: Role[] = ["warga", "kader", "bidan", "desa", "admin"];

export async function buatAkun(_prev: AkunState, formData: FormData): Promise<AkunState> {
  try {
    const admin = await assertUser(["admin"]);
    const nama = String(formData.get("nama") ?? "").trim();
    const role = String(formData.get("role") ?? "") as Role;
    const dusunRaw = String(formData.get("dusun") ?? "");
    const noHp = String(formData.get("no_hp") ?? "").trim();

    if (nama.length < 3 || nama.length > 80) return { error: "Nama lengkap harus 3 sampai 80 huruf." };
    if (!ROLES.includes(role)) return { error: "Peran tidak valid." };
    const dusunId = dusunRaw ? Number(dusunRaw) : null;
    if ((role === "warga" || role === "kader") && !dusunId) return { error: "Dusun wajib diisi untuk warga dan kader." };
    if (noHp && !/^[0-9+\-\s]{8,20}$/.test(noHp)) return { error: "Nomor HP tidak valid." };

    const acc = await createAccount({ nama, role, dusunId, noHp });
    await audit(admin.id, "buat_akun", acc.kode, { role, dusunId });
    revalidatePath("/admin");
    return { ok: { ...acc, nama, role } };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Terjadi kesalahan." };
  }
}

export async function resetAkun(_prev: AkunState, formData: FormData): Promise<AkunState> {
  try {
    const admin = await assertUser(["admin"]);
    const id = String(formData.get("id") ?? "");
    const nama = String(formData.get("nama") ?? "");
    const role = String(formData.get("role") ?? "") as Role;
    const acc = await resetCredentials(id);
    await audit(admin.id, "reset_kredensial", acc.kode);
    return { ok: { ...acc, nama, role } };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Terjadi kesalahan." };
  }
}

export async function ubahStatusAkun(formData: FormData) {
  const admin = await assertUser(["admin"]);
  const id = String(formData.get("id") ?? "");
  const aktif = String(formData.get("aktif")) === "true";
  if (id === admin.id) throw new Error("Tidak bisa menonaktifkan akun sendiri.");
  const db = createAdminClient();
  const { data, error } = await db.from("profiles").update({ aktif }).eq("id", id).select("kode").single();
  if (error) throw new Error(error.message);
  // Akun nonaktif langsung kehilangan akses: getCurrentUser() dan RLS memeriksa kolom "aktif".
  await audit(admin.id, aktif ? "aktifkan_akun" : "nonaktifkan_akun", data.kode);
  revalidatePath("/admin");
}
