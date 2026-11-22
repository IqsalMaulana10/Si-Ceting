"use server";

import { revalidatePath } from "next/cache";
import { assertUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { DUSUN } from "@/lib/constants";

export interface PosyanduActionState {
  error?: string;
  ok?: string;
}

export async function simpanJadwalPosyandu(
  _prev: PosyanduActionState,
  fd: FormData
): Promise<PosyanduActionState> {
  try {
    const user = await assertUser(["kader", "bidan", "desa", "admin"]);
    const dusun = String(fd.get("dusun") ?? "").trim();
    const tanggal = String(fd.get("tanggal") ?? "").trim();
    const jam = String(fd.get("jam") ?? "08.00 - 11.00 WIB").trim();
    const lokasi = String(fd.get("lokasi") ?? "").trim();
    const agenda = String(fd.get("agenda") ?? "").trim();

    if (!DUSUN.includes(dusun)) return { error: "Pilih dusun yang valid." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return { error: "Tanggal tidak valid." };
    if (!lokasi) return { error: "Lokasi posyandu wajib diisi." };

    const db = createAdminClient();
    const { error } = await db.from("audit_log").insert({
      actor: user.id,
      aksi: "jadwal_posyandu",
      target: dusun,
      detail: {
        dusun,
        namaPosyandu: `Posyandu Nyawiji ${dusun}`,
        tanggal,
        jam: jam || "08.00 - 11.00 WIB",
        lokasi,
        agenda: agenda || "Penimbangan BB, Pengukuran TB, PMT Gizi Lokal & Konseling",
        kaderPenanggungJawab: user.nama,
      },
    });
    if (error) return { error: error.message };

    revalidatePath("/posyandu");
    revalidatePath("/");
    return { ok: `Jadwal Posyandu Dusun ${dusun} (${tanggal}) berhasil disimpan.` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Gagal menyimpan jadwal." };
  }
}

export async function simpanAbsensiPosyandu(payload: {
  dusun: string;
  tanggal: string;
  hadirChildIds: string[];
  totalAnakDusun: number;
  kaderHadir: number;
  menuPmt: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const user = await assertUser(["kader", "bidan", "desa", "admin"]);
    if (!DUSUN.includes(payload.dusun)) {
      return { ok: false, error: "Dusun tidak valid." };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.tanggal)) {
      return { ok: false, error: "Tanggal tidak valid." };
    }

    const db = createAdminClient();
    const { error } = await db.from("audit_log").insert({
      actor: user.id,
      aksi: "absensi_posyandu",
      target: payload.dusun,
      detail: {
        dusun: payload.dusun,
        tanggal: payload.tanggal,
        hadirChildIds: payload.hadirChildIds,
        jumlahHadir: payload.hadirChildIds.length,
        totalAnakDusun: payload.totalAnakDusun,
        kaderHadir: payload.kaderHadir,
        menuPmt: payload.menuPmt,
        dicatatOleh: user.nama,
      },
    });
    if (error) return { ok: false, error: error.message };

    revalidatePath("/posyandu");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Gagal menyimpan absensi." };
  }
}
