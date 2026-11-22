/**
 * Perhitungan z-score antropometri anak usia 0-60 bulan.
 * Sumber data: WHO Child Growth Standards (tabel LMS), sama dengan acuan
 * Permenkes No. 2 Tahun 2020 tentang Standar Antropometri Anak.
 *
 * Catatan: ini alat SKRINING, bukan diagnosis medis.
 */
import raw from "./who-tables.json";

export type Sex = "L" | "P";
export type Indicator = "tbu" | "bbu" | "bbtb";

/** [key, L, M, S, SD3neg, SD2neg, SD1neg, SD0, SD1, SD2, SD3] */
type Row = number[];
const TABLES = raw.tables as unknown as Record<string, Row[]>;

const sexKey = (s: Sex) => (s === "L" ? "boys" : "girls");

export const MAX_AGE_MONTHS = 60;

/* ------------------------------------------------------------------ */
/* Umur                                                                */
/* ------------------------------------------------------------------ */

/** Umur dalam bulan penuh (completed months) dari "YYYY-MM-DD". */
export function ageInMonths(birthDate: string, measureDate: string): number {
  const [by, bm, bd] = birthDate.split("-").map(Number);
  const [my, mm, md] = measureDate.split("-").map(Number);
  if ([by, bm, bd, my, mm, md].some((n) => !Number.isFinite(n))) return NaN;
  let months = (my - by) * 12 + (mm - bm);
  if (md < bd) months -= 1;
  return months;
}

/* ------------------------------------------------------------------ */
/* Inti rumus LMS                                                      */
/* ------------------------------------------------------------------ */

function lmsZ(y: number, L: number, M: number, S: number): number {
  if (Math.abs(L) < 1e-9) return Math.log(y / M) / S;
  return (Math.pow(y / M, L) - 1) / (L * S);
}

/** Nilai y pada z-score tertentu: M(1 + L*S*z)^(1/L) */
function lmsY(z: number, L: number, M: number, S: number): number {
  if (Math.abs(L) < 1e-9) return M * Math.exp(S * z);
  return M * Math.pow(1 + L * S * z, 1 / L);
}

/**
 * Koreksi WHO untuk |z| > 3 (berlaku untuk BB/U dan BB/TB, tidak untuk TB/U).
 */
function adjustExtreme(z: number, y: number, L: number, M: number, S: number): number {
  if (z > 3) {
    const sd3 = lmsY(3, L, M, S);
    const sd23 = sd3 - lmsY(2, L, M, S);
    return 3 + (y - sd3) / sd23;
  }
  if (z < -3) {
    const sd3 = lmsY(-3, L, M, S);
    const sd23 = lmsY(-2, L, M, S) - sd3;
    return -3 + (y - sd3) / sd23;
  }
  return z;
}

/** Cari baris tabel; interpolasi linear jika key berada di antara dua baris. */
function lookup(table: Row[], key: number): { L: number; M: number; S: number } | null {
  const first = table[0][0];
  const last = table[table.length - 1][0];
  if (key < first - 1e-9 || key > last + 1e-9) return null;
  // tabel terurut naik
  let lo = 0;
  let hi = table.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (table[mid][0] <= key) lo = mid;
    else hi = mid;
  }
  const a = table[lo];
  const b = table[hi];
  if (Math.abs(a[0] - key) < 1e-9) return { L: a[1], M: a[2], S: a[3] };
  if (Math.abs(b[0] - key) < 1e-9) return { L: b[1], M: b[2], S: b[3] };
  const t = (key - a[0]) / (b[0] - a[0]);
  return {
    L: a[1] + t * (b[1] - a[1]),
    M: a[2] + t * (b[2] - a[2]),
    S: a[3] + t * (b[3] - a[3]),
  };
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ */
/* Cara ukur & koreksi tinggi                                          */
/* ------------------------------------------------------------------ */

/** "berbaring" = panjang badan (PB), "berdiri" = tinggi badan (TB) */
export type MeasureMethod = "berbaring" | "berdiri";

/** Anak < 24 bulan seharusnya diukur berbaring, >= 24 bulan berdiri. */
export function expectedMethod(ageMonths: number): MeasureMethod {
  return ageMonths < 24 ? "berbaring" : "berdiri";
}

/** Koreksi 0,7 cm bila cara ukur tidak sesuai umur (standar WHO). */
export function correctLength(
  cm: number,
  ageMonths: number,
  method: MeasureMethod,
): { cm: number; corrected: boolean } {
  const exp = expectedMethod(ageMonths);
  if (method === exp) return { cm, corrected: false };
  // berdiri tapi anak < 24 bln -> pendek terukur, tambah 0,7
  // berbaring tapi anak >= 24 bln -> panjang terukur, kurangi 0,7
  return { cm: method === "berdiri" ? cm + 0.7 : cm - 0.7, corrected: true };
}

/* ------------------------------------------------------------------ */
/* Z-score per indikator                                               */
/* ------------------------------------------------------------------ */

export function zTbu(sex: Sex, ageMonths: number, heightCm: number): number | null {
  if (ageMonths < 0 || ageMonths > MAX_AGE_MONTHS) return null;
  const t = TABLES[`${ageMonths < 24 ? "lhfa_len" : "lhfa_hgt"}_${sexKey(sex)}`];
  const p = lookup(t, ageMonths);
  if (!p) return null;
  return round2(lmsZ(heightCm, p.L, p.M, p.S)); // tanpa penyesuaian ekstrem
}

export function zBbu(sex: Sex, ageMonths: number, weightKg: number): number | null {
  if (ageMonths < 0 || ageMonths > MAX_AGE_MONTHS) return null;
  const p = lookup(TABLES[`wfa_${sexKey(sex)}`], ageMonths);
  if (!p) return null;
  const z = lmsZ(weightKg, p.L, p.M, p.S);
  return round2(adjustExtreme(z, weightKg, p.L, p.M, p.S));
}

export function zBbtb(
  sex: Sex,
  ageMonths: number,
  heightCm: number,
  weightKg: number,
): number | null {
  if (ageMonths < 0 || ageMonths > MAX_AGE_MONTHS) return null;
  const t = TABLES[`${ageMonths < 24 ? "wfl" : "wfh"}_${sexKey(sex)}`];
  const p = lookup(t, heightCm);
  if (!p) return null;
  const z = lmsZ(weightKg, p.L, p.M, p.S);
  return round2(adjustExtreme(z, weightKg, p.L, p.M, p.S));
}

/* ------------------------------------------------------------------ */
/* Kategori (Permenkes 2/2020)                                         */
/* ------------------------------------------------------------------ */

export type TbuCategory = "sangat_pendek" | "pendek" | "normal" | "tinggi";
export type BbuCategory = "bb_sangat_kurang" | "bb_kurang" | "normal" | "risiko_bb_lebih";
export type BbtbCategory =
  | "gizi_buruk"
  | "gizi_kurang"
  | "gizi_baik"
  | "berisiko_gizi_lebih"
  | "gizi_lebih"
  | "obesitas";

export function categoryTbu(z: number): TbuCategory {
  if (z < -3) return "sangat_pendek";
  if (z < -2) return "pendek";
  if (z <= 3) return "normal";
  return "tinggi";
}

export function categoryBbu(z: number): BbuCategory {
  if (z < -3) return "bb_sangat_kurang";
  if (z < -2) return "bb_kurang";
  if (z <= 1) return "normal";
  return "risiko_bb_lebih";
}

export function categoryBbtb(z: number): BbtbCategory {
  if (z < -3) return "gizi_buruk";
  if (z < -2) return "gizi_kurang";
  if (z <= 1) return "gizi_baik";
  if (z <= 2) return "berisiko_gizi_lebih";
  if (z <= 3) return "gizi_lebih";
  return "obesitas";
}

export const LABEL: Record<string, string> = {
  sangat_pendek: "Sangat pendek",
  pendek: "Pendek (stunting)",
  normal: "Normal",
  tinggi: "Tinggi",
  bb_sangat_kurang: "Berat badan sangat kurang",
  bb_kurang: "Berat badan kurang",
  risiko_bb_lebih: "Risiko berat badan lebih",
  gizi_buruk: "Gizi buruk",
  gizi_kurang: "Gizi kurang",
  gizi_baik: "Gizi baik",
  berisiko_gizi_lebih: "Berisiko gizi lebih",
  gizi_lebih: "Gizi lebih",
  obesitas: "Obesitas",
};

/* ------------------------------------------------------------------ */
/* Status sederhana untuk warga (label Si Ceting)                      */
/* ------------------------------------------------------------------ */

export type StatusStunting = "normal" | "waspada" | "stunting" | "stunting_berat";

/** Ambang "waspada" (perlu dikonfirmasi bidan desa). */
export const WASPADA_Z = -1;
/** Penurunan z-score TB/U dibanding pengukuran sebelumnya yang dianggap "grafik turun". */
export const TURUN_Z = 0.5;

export function statusStunting(z: number, prevZ?: number | null): StatusStunting {
  if (z < -3) return "stunting_berat";
  if (z < -2) return "stunting";
  if (z < WASPADA_Z) return "waspada";
  if (prevZ != null && z < 0 && prevZ - z >= TURUN_Z) return "waspada";
  return "normal";
}

export const STATUS_LABEL: Record<StatusStunting, string> = {
  normal: "Normal",
  waspada: "Waspada (risiko stunting)",
  stunting: "Stunting",
  stunting_berat: "Stunting berat",
};

/* ------------------------------------------------------------------ */
/* Satu pintu: hitung semuanya                                         */
/* ------------------------------------------------------------------ */

export interface AssessInput {
  sex: Sex;
  birthDate: string; // YYYY-MM-DD
  measureDate: string; // YYYY-MM-DD
  weightKg: number;
  heightCm: number;
  method: MeasureMethod;
  prevZTbu?: number | null;
}

export interface Assessment {
  ageMonths: number;
  heightUsedCm: number;
  heightCorrected: boolean;
  zTbu: number | null;
  zBbu: number | null;
  zBbtb: number | null;
  tbu: TbuCategory | null;
  bbu: BbuCategory | null;
  bbtb: BbtbCategory | null;
  status: StatusStunting | null;
  /** Peringatan yang perlu dibaca pengguna (input tak wajar, di luar rentang, dll). */
  warnings: string[];
  /** true jika ada nilai yang kemungkinan salah ukur/salah ketik (flag WHO). */
  implausible: boolean;
}

export function assess(i: AssessInput): Assessment {
  const warnings: string[] = [];
  const age = ageInMonths(i.birthDate, i.measureDate);

  const empty: Assessment = {
    ageMonths: age,
    heightUsedCm: i.heightCm,
    heightCorrected: false,
    zTbu: null,
    zBbu: null,
    zBbtb: null,
    tbu: null,
    bbu: null,
    bbtb: null,
    status: null,
    warnings,
    implausible: false,
  };

  if (!Number.isFinite(age)) {
    warnings.push("Tanggal lahir atau tanggal ukur tidak valid.");
    return empty;
  }
  if (age < 0) {
    warnings.push("Tanggal ukur tidak boleh sebelum tanggal lahir.");
    return empty;
  }
  if (age > MAX_AGE_MONTHS) {
    warnings.push("Kalkulator ini hanya untuk anak usia 0 sampai 60 bulan.");
    return empty;
  }
  if (!(i.weightKg > 0) || !(i.heightCm > 0)) {
    warnings.push("Berat dan tinggi badan harus lebih dari 0.");
    return empty;
  }

  const fixed = correctLength(i.heightCm, age, i.method);
  const h = fixed.cm;
  if (fixed.corrected) {
    warnings.push(
      `Cara ukur tidak sesuai umur, tinggi dikoreksi ${i.method === "berdiri" ? "+" : "-"}0,7 cm.`,
    );
  }

  const tz = zTbu(i.sex, age, h);
  const bz = zBbu(i.sex, age, i.weightKg);
  const wz = zBbtb(i.sex, age, h, i.weightKg);

  if (wz === null) {
    warnings.push("Tinggi badan di luar rentang tabel BB/TB, indikator BB/TB tidak dihitung.");
  }

  // Batas nilai tidak masuk akal (flag WHO)
  let implausible = false;
  if (tz !== null && (tz < -6 || tz > 6)) implausible = true;
  if (bz !== null && (bz < -6 || bz > 5)) implausible = true;
  if (wz !== null && (wz < -5 || wz > 5)) implausible = true;
  if (implausible) {
    warnings.push("Hasil tampak tidak wajar. Periksa kembali berat, tinggi, dan tanggal lahir.");
  }

  return {
    ageMonths: age,
    heightUsedCm: h,
    heightCorrected: fixed.corrected,
    zTbu: tz,
    zBbu: bz,
    zBbtb: wz,
    tbu: tz === null ? null : categoryTbu(tz),
    bbu: bz === null ? null : categoryBbu(bz),
    bbtb: wz === null ? null : categoryBbtb(wz),
    status: tz === null ? null : statusStunting(tz, i.prevZTbu),
    warnings,
    implausible,
  };
}

/* ------------------------------------------------------------------ */
/* Data kurva untuk grafik                                             */
/* ------------------------------------------------------------------ */

export interface CurvePoint {
  month: number;
  sd3neg: number;
  sd2neg: number;
  sd1neg: number;
  median: number;
  sd1: number;
  sd2: number;
  sd3: number;
}

/** Kurva TB/U atau BB/U per bulan (0-60). */
export function getCurve(indicator: "tbu" | "bbu", sex: Sex): CurvePoint[] {
  const sk = sexKey(sex);
  const rows: Row[] =
    indicator === "bbu"
      ? TABLES[`wfa_${sk}`]
      : [...TABLES[`lhfa_len_${sk}`].slice(0, -1), ...TABLES[`lhfa_hgt_${sk}`]];
  return rows.map((r) => ({
    month: r[0],
    sd3neg: r[4],
    sd2neg: r[5],
    sd1neg: r[6],
    median: r[7],
    sd1: r[8],
    sd2: r[9],
    sd3: r[10],
  }));
}
