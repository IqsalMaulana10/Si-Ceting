"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const TABS = [
  { href: "/kader", label: "Ringkasan" },
  { href: "/kader/anak", label: "Data Anak" },
  { href: "/kader/input", label: "Input Massal" },
  { href: "/kader/rekap", label: "Rekap & Excel" },
  { href: "/posyandu", label: "Jadwal & Absensi" },
];

export function KaderTabs() {
  const pathname = usePathname();
  const sp = useSearchParams();
  const q = sp.get("dusun");
  return (
    <nav aria-label="Menu kader" className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {TABS.map((t) => {
        const active = t.href === "/kader" ? pathname === "/kader" : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={q ? `${t.href}?dusun=${q}` : t.href}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${
              active ? "bg-kelor-700 text-white" : "bg-white text-kelor-900 ring-1 ring-kelor-100"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DusunFilter({ dusun, selected }: { dusun: { id: number; nama: string }[]; selected: number | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  return (
    <select
      aria-label="Pilih dusun"
      value={selected ?? ""}
      onChange={(e) => {
        const p = new URLSearchParams(sp.toString());
        if (e.target.value) p.set("dusun", e.target.value);
        else p.delete("dusun");
        router.push(`${pathname}?${p.toString()}`);
      }}
      className="w-full rounded-xl border border-kelor-200 bg-white/80 px-3 py-2.5 text-base font-semibold"
    >
      <option value="">Semua dusun</option>
      {dusun.map((d) => (
        <option key={d.id} value={d.id}>
          {d.nama}
        </option>
      ))}
    </select>
  );
}
