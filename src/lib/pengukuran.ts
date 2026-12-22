import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CurrentUser } from "@/lib/auth";
import { audit } from "@/lib/accounts";
import { assess, type MeasureMethod, type Sex } from "@/lib/who/zscore";
import {
  klasifikasiLila,
  LILA_MAX,
  LILA_MIN,
  LK_MAX,
  LK_MIN,
  type LilaKategori,
} from "@/lib/ukuran-pelengkap";

export interface MeasureInput {
  childId: string;
  tanggal: string; // YYYY-MM-DD
  beratKg: number;
  tinggiCm: number;
  cara: MeasureMethod;
  /** Opsional, data pelengkap (tidak mempengaruhi status stunting). */
  lingkarKepalaCm?: number | null;
  lilaCm?: number | null;
}

export interface MeasureResult {
  ok: boolean;
  error?: string;
  status?: string;
  zTbu?: number | null;
  ageMonths?: number;
  lila?: LilaKategori | null;
}

/** Tanggal hari ini di zona waktu WIB (YYYY-MM-DD). */
export function todayWib(): string {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Menyimpan satu pengukuran. Semua pemeriksaan hak akses dan perhitungan WHO
 * dilakukan di server; klien tidak bisa mengirim z-score sendiri.
 */
export async function saveMeasurement(user: CurrentUser, i: MeasureInput): Promise<MeasureResult> {
  if (!DATE_RE.test(i.tanggal)) return { ok: false, error: "Tanggal tidak valid." };
  if (i.tanggal > todayWib()) return { ok: false, error: "Tanggal tidak boleh di masa depan." };
  if (!Number.isFinite(i.beratKg) || !Number.isFinite(i.tinggiCm)) {
    return { ok: false, error: "Berat dan tinggi harus berupa angka." };
  }
  const berat = round1(i.beratKg);
  const tinggi = round1(i.tinggiCm);
  if (!(berat > 0 && berat < 40)) return { ok: false, error: "Berat badan tidak wajar (0-40 kg)." };
  if (!(tinggi > 20 && tinggi < 150)) return { ok: false, error: "Tinggi badan tidak wajar (20-150 cm)." };
  if (i.cara !== "berbaring" && i.cara !== "berdiri") return { ok: false, error: "Cara ukur tidak valid." };

  const lk = i.lingkarKepalaCm ?? null;
  const lila = i.lilaCm ?? null;
  if (lk !== null && !(Number.isFinite(lk) && lk >= LK_MIN && lk <= LK_MAX)) {
    return { ok: false, error: `Lingkar kepala tidak wajar (${LK_MIN}-${LK_MAX} cm).` };
  }
  if (lila !== null && !(Number.isFinite(lila) && lila >= LILA_MIN && lila <= LILA_MAX)) {
    return { ok: false, error: `LILA tidak wajar (${LILA_MIN}-${LILA_MAX} cm).` };
  }

  const db = createAdminClient();
  const { data: child } = await db
    .from("children")
    .select("id,jenis_kelamin,tanggal_lahir,dusun_id,parent_id,aktif")
    .eq("id", i.childId)
    .maybeSingle();
  if (!child || !child.aktif) return { ok: false, error: "Data anak tidak ditemukan." };

  // Hak akses
  let sumber: "posyandu" | "mandiri";
  if (user.role === "admin" || user.role === "bidan") sumber = "posyandu";
  else if (user.role === "kader" && user.dusunId === child.dusun_id) sumber = "posyandu";
  else if (user.role === "warga" && child.parent_id === user.id) sumber = "mandiri";
  else return { ok: false, error: "Anda tidak berhak mengisi data anak ini." };

  // Pengukuran sebelumnya (untuk tren)
  const { data: prev } = await db
    .from("measurements")
    .select("z_tbu")
    .eq("child_id", child.id)
    .lt("tanggal_ukur", i.tanggal)
    .order("tanggal_ukur", { ascending: false })
    .limit(1)
    .maybeSingle();

  const r = assess({
    sex: child.jenis_kelamin as Sex,
    birthDate: child.tanggal_lahir,
    measureDate: i.tanggal,
    weightKg: berat,
    heightCm: tinggi,
    method: i.cara,
    prevZTbu: prev?.z_tbu != null ? Number(prev.z_tbu) : null,
  });

  if (r.status === null || r.zTbu === null) {
    return { ok: false, error: r.warnings[0] ?? "Data tidak bisa dihitung." };
  }
  if (r.implausible) {
    return { ok: false, error: "Hasil tidak wajar. Periksa kembali berat, tinggi, dan tanggal lahir anak." };
  }

  const { error } = await db.from("measurements").upsert(
    {
      child_id: child.id,
      tanggal_ukur: i.tanggal,
      umur_bulan: r.ageMonths,
      berat_kg: berat,
      tinggi_cm: tinggi,
      cara_ukur: i.cara,
      z_tbu: r.zTbu,
      z_bbu: r.zBbu,
      z_bbtb: r.zBbtb,
      kategori_tbu: r.tbu,
      kategori_bbu: r.bbu,
      kategori_bbtb: r.bbtb,
      status: r.status,
      // Hanya dikirim bila diisi, supaya pengukuran biasa tetap jalan dan nilai lama tidak terhapus.
      ...(lk !== null ? { lingkar_kepala_cm: round1(lk) } : {}),
      ...(lila !== null ? { lila_cm: round1(lila) } : {}),
      sumber,
      diinput_oleh: user.id,
    },
    { onConflict: "child_id,tanggal_ukur" },
  );
  if (error) {
    if (/lingkar_kepala_cm|lila_cm/.test(error.message)) {
      return {
        ok: false,
        error: "Kolom LK/LILA belum ada di database. Minta admin menjalankan migrasi 0003_lk_lila.sql di Supabase, atau kosongkan LK dan LILA dulu.",
      };
    }
    return { ok: false, error: `Gagal menyimpan: ${error.message}` };
  }

  await audit(user.id, "simpan_pengukuran", child.id, { tanggal: i.tanggal, sumber });
  return {
    ok: true,
    status: r.status,
    zTbu: r.zTbu,
    ageMonths: r.ageMonths,
    lila: lila !== null ? klasifikasiLila(round1(lila), r.ageMonths) : null,
  };
}
