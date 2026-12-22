"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AGE_GROUP_INFO,
  RECIPES,
  type AgeGroup,
  type Recipe,
} from "@/lib/mpasi-data";

export function ResepClient() {
  const [usia, setUsia] = useState<AgeGroup | "semua">("semua");
  const [maxBudget, setMaxBudget] = useState<number | null>(null);
  const [cari, setCari] = useState("");

  const filtered = RECIPES.filter((r) => {
    if (usia !== "semua" && !r.kelompokUsia.includes(usia)) return false;
    if (maxBudget !== null && r.estimasiBiaya > maxBudget) return false;
    if (cari.trim()) {
      const q = cari.toLowerCase();
      const matchJudul = r.judul.toLowerCase().includes(q);
      const matchBahan = r.bahan.some((b) => b.nama.toLowerCase().includes(q));
      if (!matchJudul && !matchBahan) return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Filter Kelompok Usia */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Pilih Umur Anak (Panduan Tekstur & Takaran)
        </p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["semua", "Semua Umur"],
              ["6-8", "6 - 8 Bulan"],
              ["9-11", "9 - 11 Bulan"],
              ["12-23", "1 - 2 Tahun"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setUsia(val)}
              className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                usia === val
                  ? "bg-kelor-700 text-white shadow-sm"
                  : "bg-white text-neutral-700 ring-1 ring-neutral-200 hover:bg-kelor-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Kotak panduan tekstur ketika umur dipilih */}
      {usia !== "semua" && (
        <div className="rounded-2xl border border-kelor-200 bg-kelor-50 p-4 text-sm text-kelor-900">
          <p className="font-extrabold">
            📌 Standar MPASI Usia {AGE_GROUP_INFO[usia].label} (Kemenkes RI)
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs">
            <li>
              <b>Tekstur:</b> {AGE_GROUP_INFO[usia].tekstur}
            </li>
            <li>
              <b>Frekuensi:</b> {AGE_GROUP_INFO[usia].frekuensi}
            </li>
            <li>
              <b>Takaran per makan:</b> {AGE_GROUP_INFO[usia].porsiMangkuk}
            </li>
          </ul>
        </div>
      )}

      {/* Filter Cari & Budget Cepat */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari bahan: kelor, lele, telur, tempe..."
          className="w-full rounded-xl border border-kelor-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none focus:border-kelor-700"
        />
        <div className="flex gap-1.5">
          {[
            { label: "Semua Harga", v: null },
            { label: "≤ Rp 5.500", v: 5500 },
            { label: "≤ Rp 7.500", v: 7500 },
          ].map((b) => (
            <button
              key={b.label}
              type="button"
              onClick={() => setMaxBudget(b.v)}
              className={`whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold ${
                maxBudget === b.v
                  ? "bg-jingga-500 text-white"
                  : "bg-white text-neutral-700 ring-1 ring-neutral-200"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Daftar Kartu Resep */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <RecipeCard key={r.slug} recipe={r} selectedAge={usia === "semua" ? null : usia} />
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-neutral-500 ring-1 ring-neutral-100">
            Tidak ada resep yang cocok dengan pencarian ini.
          </div>
        )}
      </div>
    </div>
  );
}

function RecipeCard({
  recipe,
  selectedAge,
}: {
  recipe: Recipe;
  selectedAge: AgeGroup | null;
}) {
  return (
    <Link
      href={`/resep/${recipe.slug}`}
      className="glass block overflow-hidden"
    >
      <div className="relative aspect-[16/10] w-full bg-kelor-100">
        <Image
          src={recipe.foto}
          alt={recipe.judul}
          fill
          sizes="(min-width: 640px) 400px, 100vw"
          className="object-cover"
        />
      </div>
      <div className="p-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-kelor-100 px-2.5 py-0.5 text-[11px] font-bold text-kelor-900">
              👶 {recipe.usiaIdealLabel}
            </span>
            <span className="rounded-full bg-jingga-100 px-2.5 py-0.5 text-[11px] font-bold text-jingga-700">
              💰 Rp {recipe.estimasiBiaya.toLocaleString("id-ID")} ({recipe.porsi} porsi)
            </span>
          </div>
          <h2 className="mt-1.5 text-base font-extrabold text-neutral-900">
            {recipe.judul}
          </h2>
          <p className="mt-0.5 text-xs text-neutral-600">{recipe.subjudul}</p>

          {/* Ringkasan Gizi */}
          <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-neutral-500">
            <span>🔥 {recipe.kaloriKkal} kkal</span>
            <span>💪 Protein {recipe.proteinGram}g</span>
            <span>🩸 Zat Besi {recipe.zatBesiMg}mg</span>
            <span>⏱️ {recipe.waktuMasakMenit} mnt</span>
          </div>

          {selectedAge && (
            <p className="mt-2 rounded-xl bg-kelor-50 px-3 py-1.5 text-xs text-kelor-900">
              <b>Takaran {AGE_GROUP_INFO[selectedAge].label}:</b>{" "}
              {recipe.takaranPerUmur[selectedAge]}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
