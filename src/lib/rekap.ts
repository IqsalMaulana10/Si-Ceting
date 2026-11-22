import "server-only";
import type { ChildWithLatest, Ringkasan } from "@/lib/kader-data";
import { ringkas } from "@/lib/kader-data";

export interface RekapDusun extends Ringkasan {
  dusunId: number;
  dusun: string;
}

/** Rekap per dusun (hanya dusun yang punya anak, urut prevalensi tertinggi). */
export function rekapPerDusun(rows: ChildWithLatest[], dusun: { id: number; nama: string }[]): RekapDusun[] {
  return dusun
    .map((d) => ({
      dusunId: d.id,
      dusun: d.nama,
      ...ringkas(rows.filter((r) => r.child.dusun_id === d.id)),
    }))
    .filter((r) => r.total > 0)
    .sort((a, b) => prevalensi(b) - prevalensi(a) || a.dusun.localeCompare(b.dusun));
}

/** Persentase stunting (pendek + sangat pendek) dari anak yang sudah diukur. */
export function prevalensi(r: Ringkasan): number {
  return r.diukur ? ((r.stunting + r.stunting_berat) / r.diukur) * 100 : 0;
}
