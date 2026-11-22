"use server";

import { revalidatePath } from "next/cache";
import { assertUser, getCurrentUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { DUSUN } from "@/lib/constants";

export interface TanyaActionState {
  error?: string;
  ok?: string;
}

export async function kirimPertanyaan(
  _prev: TanyaActionState,
  fd: FormData
): Promise<TanyaActionState> {
  try {
    const user = await getCurrentUser();
    const namaPenanya =
      user?.nama || String(fd.get("nama") ?? "").trim() || "Warga Candirejo";
    const dusun = String(fd.get("dusun") ?? "Pucangsari").trim();
    const usiaAnak = String(fd.get("usia_anak") ?? "").trim();
    const pesan = String(fd.get("pesan") ?? "").trim();

    if (pesan.length < 5) {
      return { error: "Tulis pertanyaan minimal 5 karakter." };
    }
    if (!DUSUN.includes(dusun)) {
      return { error: "Pilih dusun yang valid." };
    }

    const db = createAdminClient();
    const { error } = await db.from("audit_log").insert({
      actor: user?.id ?? null,
      aksi: "tanya_kader",
      target: dusun,
      detail: {
        namaPenanya,
        dusun,
        usiaAnak: usiaAnak || "-",
        pesan,
      },
    });
    if (error) return { error: error.message };

    revalidatePath("/tanya");
    return {
      ok: "Pertanyaan berhasil dikirim! Kader atau Bidan Desa akan segera membalas di papan konsultasi ini.",
    };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal mengirim pertanyaan." };
  }
}

export async function balasPertanyaan(
  _prev: TanyaActionState,
  fd: FormData
): Promise<TanyaActionState> {
  try {
    const staff = await assertUser(["kader", "bidan", "desa", "admin"]);
    const questionId = String(fd.get("question_id") ?? "").trim();
    const balasan = String(fd.get("balasan") ?? "").trim();

    if (!questionId) return { error: "ID pertanyaan tidak ditemukan." };
    if (balasan.length < 3) return { error: "Tulis balasan minimal 3 karakter." };

    const db = createAdminClient();
    const { error } = await db.from("audit_log").insert({
      actor: staff.id,
      aksi: "jawab_kader",
      target: questionId,
      detail: {
        questionId: Number(questionId),
        balasan,
        dijawabOleh: `${staff.nama} (${staff.role.toUpperCase()})`,
      },
    });
    if (error) return { error: error.message };

    revalidatePath("/tanya");
    return { ok: "Balasan berhasil dikirim." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal mengirim balasan." };
  }
}
