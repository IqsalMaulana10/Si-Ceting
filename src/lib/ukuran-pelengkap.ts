// Ukuran pelengkap Posyandu: Lingkar Kepala (LK) dan Lingkar Lengan Atas (LILA).
// Keduanya TIDAK dipakai untuk menentukan stunting (itu hanya TB/U). Aman diimpor dari komponen client.

export const LK_MIN = 20;
export const LK_MAX = 65;
export const LILA_MIN = 5;
export const LILA_MAX = 30;

/** LILA hanya dinilai untuk balita 6-59 bulan. */
export const LILA_UMUR_MIN = 6;
export const LILA_UMUR_MAX = 59;

export type LilaKategori = "normal" | "gizi_kurang" | "gizi_buruk";

export const LILA_LABEL: Record<LilaKategori, string> = {
  normal: "LILA normal",
  gizi_kurang: "LILA: gizi kurang",
  gizi_buruk: "LILA: gizi buruk",
};

/**
 * Skrining gizi akut dari LILA (batas umum): < 11,5 cm gizi buruk, 11,5 sampai < 12,5 cm gizi kurang,
 * >= 12,5 cm normal. Mengembalikan null bila usia di luar 6-59 bulan atau nilai tidak valid.
 */
export function klasifikasiLila(lilaCm: number | null | undefined, umurBulan: number): LilaKategori | null {
  if (lilaCm == null || !Number.isFinite(lilaCm)) return null;
  if (!Number.isFinite(umurBulan) || umurBulan < LILA_UMUR_MIN || umurBulan > LILA_UMUR_MAX) return null;
  if (lilaCm < 11.5) return "gizi_buruk";
  if (lilaCm < 12.5) return "gizi_kurang";
  return "normal";
}
