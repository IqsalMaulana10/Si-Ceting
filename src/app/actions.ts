"use server";

import { revalidatePath } from "next/cache";
import { assertUser } from "@/lib/auth";
import { saveMeasurement, todayWib, type MeasureResult } from "@/lib/pengukuran";
import { createAdminClient } from "@/lib/supabase/admin";
import { audit } from "@/lib/accounts";
import { KODE_RE } from "@/lib/credentials";
import type { MeasureMethod } from "@/lib/who/zscore";

export interface SimpleState {
  error?: string;
  ok?: string;
}

const num = (v: FormDataEntryValue | null) => parseFloat(String(v ?? "").replace(",", "."));
/** Kolom opsional: kosong -> null; isi yang bukan angka -> NaN (ditolak server). */
const numOpt = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : parseFloat(s.replace(",", "."));
};

/** Satu pengukuran (form di halaman anak): warga untuk anaknya, petugas untuk anak di wilayahnya. */
export async function simpanPengukuran(_prev: SimpleState, fd: FormData): Promise<SimpleState> {
  try {
    const user = await assertUser();
    const childId = String(fd.get("child_id") ?? "");
    const r = await saveMeasurement(user, {
      childId,
      tanggal: String(fd.get("tanggal") ?? ""),
      beratKg: num(fd.get("berat")),
      tinggiCm: num(fd.get("tinggi")),
      cara: String(fd.get("cara") ?? "") as MeasureMethod,
      lingkarKepalaCm: numOpt(fd.get("lk")),
      lilaCm: numOpt(fd.get("lila")),
    });
    if (!r.ok) return { error: r.error };
    revalidatePath(`/anak/${childId}`);
    return { ok: "Pengukuran tersimpan." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Terjadi kesalahan." };
  }
}

export interface BulkRow {
  childId: string;
  beratKg: number;
  tinggiCm: number;
  cara: MeasureMethod;
  lkCm?: number | null;
  lilaCm?: number | null;
}

/** Input massal untuk Mode Kader: satu tanggal, banyak anak. */
export async function simpanBanyak(
  tanggal: string,
  rows: BulkRow[],
): Promise<Record<string, MeasureResult>> {
  const user = await assertUser(["kader", "bidan", "admin"]);
  if (!Array.isArray(rows) || rows.length > 300) throw new Error("Terlalu banyak baris.");
  const out: Record<string, MeasureResult> = {};
  for (const r of rows) {
    out[r.childId] = await saveMeasurement(user, {
      childId: String(r.childId),
      tanggal,
      beratKg: Number(r.beratKg),
      tinggiCm: Number(r.tinggiCm),
      cara: r.cara,
      lingkarKepalaCm: r.lkCm == null ? null : Number(r.lkCm),
      lilaCm: r.lilaCm == null ? null : Number(r.lilaCm),
    });
  }
  revalidatePath("/kader", "layout");
  return out;
}

/** Mendaftarkan anak baru (kader hanya untuk dusunnya). */
export async function tambahAnak(_prev: SimpleState, fd: FormData): Promise<SimpleState> {
  try {
    const user = await assertUser(["kader", "bidan", "admin"]);
    const nama = String(fd.get("nama") ?? "").trim();
    const jk = String(fd.get("jk") ?? "");
    const lahir = String(fd.get("lahir") ?? "");
    const namaIbu = String(fd.get("nama_ibu") ?? "").trim();
    const rt = String(fd.get("rt") ?? "").trim();
    const rw = String(fd.get("rw") ?? "").trim();
    const kodeOrtu = String(fd.get("kode_ortu") ?? "").trim().toUpperCase();
    const dusunId = user.role === "kader" ? user.dusunId : Number(fd.get("dusun"));

    if (nama.length < 2 || nama.length > 80) return { error: "Nama anak harus 2 sampai 80 huruf." };
    if (jk !== "L" && jk !== "P") return { error: "Pilih jenis kelamin." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lahir) || lahir > todayWib()) return { error: "Tanggal lahir tidak valid." };
    const umurTahun = (Date.parse(todayWib()) - Date.parse(lahir)) / (365.25 * 86400000);
    if (umurTahun > 6) return { error: "Anak lebih dari 5 tahun, di luar cakupan balita." };
    if (!dusunId) return { error: "Dusun wajib dipilih." };

    const db = createAdminClient();
    let parentId: string | null = null;
    if (kodeOrtu) {
      if (!KODE_RE.test(kodeOrtu)) return { error: "Format ID orang tua tidak sesuai (contoh CR-0002)." };
      const { data: ortu } = await db
        .from("profiles")
        .select("id,role,aktif,dusun_id")
        .eq("kode", kodeOrtu)
        .maybeSingle();
      if (!ortu || !ortu.aktif || ortu.role !== "warga") return { error: "ID orang tua tidak ditemukan atau bukan akun warga." };
      parentId = ortu.id;
    }

    const { data, error } = await db
      .from("children")
      .insert({
        nama,
        jenis_kelamin: jk,
        tanggal_lahir: lahir,
        dusun_id: dusunId,
        rt: rt || null,
        rw: rw || null,
        nama_ibu: namaIbu || null,
        parent_id: parentId,
        created_by: user.id,
      })
      .select("id")
      .single();
    if (error) return { error: `Gagal menyimpan: ${error.message}` };
    await audit(user.id, "tambah_anak", data.id, { dusunId });
    revalidatePath("/kader", "layout");
    return { ok: `${nama} berhasil didaftarkan.` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Terjadi kesalahan." };
  }
}

/** Menghubungkan anak ke akun orang tua (hanya petugas berwenang). */
export async function hubungkanOrtu(_prev: SimpleState, fd: FormData): Promise<SimpleState> {
  try {
    const user = await assertUser(["kader", "bidan", "admin"]);
    const childId = String(fd.get("child_id") ?? "");
    const kode = String(fd.get("kode_ortu") ?? "").trim().toUpperCase();
    if (!KODE_RE.test(kode)) return { error: "Format ID tidak sesuai (contoh CR-0002)." };
    const db = createAdminClient();
    const { data: child } = await db.from("children").select("id,dusun_id").eq("id", childId).maybeSingle();
    if (!child) return { error: "Anak tidak ditemukan." };
    if (user.role === "kader" && child.dusun_id !== user.dusunId) return { error: "Anak ini bukan di dusun Anda." };
    const { data: ortu } = await db.from("profiles").select("id,role,aktif").eq("kode", kode).maybeSingle();
    if (!ortu || !ortu.aktif || ortu.role !== "warga") return { error: "ID tidak ditemukan atau bukan akun warga." };
    const { error } = await db.from("children").update({ parent_id: ortu.id }).eq("id", childId);
    if (error) return { error: error.message };
    await audit(user.id, "hubungkan_ortu", childId, { kode });
    revalidatePath(`/anak/${childId}`);
    return { ok: "Akun orang tua terhubung." };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Terjadi kesalahan." };
  }
}
