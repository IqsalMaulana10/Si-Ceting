import type { StatusStunting } from "@/lib/who/zscore";
import { LILA_LABEL, type LilaKategori } from "@/lib/ukuran-pelengkap";

export const STATUS_LABEL_UI: Record<StatusStunting, string> = {
  normal: "Normal",
  waspada: "Waspada",
  stunting: "Stunting",
  stunting_berat: "Stunting berat",
};

const STATUS_CLASS: Record<StatusStunting, string> = {
  normal: "bg-kelor-100 text-kelor-900",
  waspada: "bg-amber-100 text-amber-900",
  stunting: "bg-orange-100 text-orange-900",
  stunting_berat: "bg-red-100 text-red-900",
};

export function StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status || !(status in STATUS_CLASS)) {
    return (
      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-bold text-neutral-500">
        Belum diukur
      </span>
    );
  }
  const s = status as StatusStunting;
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_CLASS[s]}`}>
      {STATUS_LABEL_UI[s]}
    </span>
  );
}

/** Penanda skrining LILA (data pelengkap, bukan status stunting). */
export function LilaBadge({ kategori }: { kategori: LilaKategori | null | undefined }) {
  if (!kategori) return null;
  const cls =
    kategori === "normal"
      ? "bg-kelor-100 text-kelor-900"
      : kategori === "gizi_kurang"
        ? "bg-amber-100 text-amber-900"
        : "bg-red-100 text-red-900";
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>{LILA_LABEL[kategori]}</span>;
}

export function umurLabel(bulan: number): string {
  if (bulan < 24) return `${bulan} bln`;
  const th = Math.floor(bulan / 12);
  const sisa = bulan % 12;
  return sisa ? `${th} th ${sisa} bln` : `${th} th`;
}

export function formatTanggal(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const bln = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${d} ${bln[m - 1]} ${y}`;
}
