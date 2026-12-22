"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AGE_GROUP_INFO,
  BAHAN_RUMAH_OPTIONS,
  RECIPES,
  type AgeGroup,
} from "@/lib/mpasi-data";

export function BudgetClient() {
  const [budget, setBudget] = useState<number>(10000);
  const [usia, setUsia] = useState<AgeGroup>("9-11");
  const [punyaDiRumah, setPunyaDiRumah] = useState<string[]>(["beras", "kelor"]);

  const toggleBahan = (id: string) => {
    setPunyaDiRumah((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const calculated = RECIPES.filter((r) => r.kelompokUsia.includes(usia))
    .map((r) => {
      const rincian = r.bahan.map((b) => {
        const gratis = b.harga === 0 || punyaDiRumah.includes(b.idBahan);
        return {
          ...b,
          biayaKeluar: gratis ? 0 : b.harga,
          gratis,
        };
      });
      const totalBelanja = rincian.reduce((acc, x) => acc + x.biayaKeluar, 0);
      const hemat = r.estimasiBiaya - totalBelanja;
      return {
        recipe: r,
        rincian,
        totalBelanja,
        hemat,
        masukBudget: totalBelanja <= budget,
        sisaUang: budget - totalBelanja,
      };
    })
    .sort((a, b) => a.totalBelanja - b.totalBelanja);

  const rekomendasiMasuk = calculated.filter((c) => c.masukBudget);

  // Cari paket kombo 2 menu (Makan Utama + Selingan/Menu Kedua) yang totalnya <= budget
  let komboHarian: {
    menu1: (typeof calculated)[number];
    menu2: (typeof calculated)[number];
    totalKombo: number;
    totalPorsi: number;
  } | null = null;

  if (rekomendasiMasuk.length >= 2) {
    outer: for (let i = 0; i < rekomendasiMasuk.length; i++) {
      for (let j = i + 1; j < rekomendasiMasuk.length; j++) {
        const a = rekomendasiMasuk[i];
        const b = rekomendasiMasuk[j];
        if (a.totalBelanja + b.totalBelanja <= budget) {
          komboHarian = {
            menu1: a,
            menu2: b,
            totalKombo: a.totalBelanja + b.totalBelanja,
            totalPorsi: a.recipe.porsi + b.recipe.porsi,
          };
          break outer;
        }
      }
    }
  }

  return (
    <div className="space-y-5 lg:grid lg:grid-cols-[26rem_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0 lg:[&>*:not(:first-child)]:col-start-2">
      {/* Panel Input Kalkulator */}
      <div className="space-y-4 glass p-5 lg:sticky lg:top-24 lg:row-span-2 lg:row-start-1">
        {/* 1. Pilih Budget */}
        <div>
          <label className="block text-sm font-extrabold text-neutral-900">
            1. Berapa uang belanja MPASI hari ini?
          </label>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {[5000, 8000, 10000, 15000].map((nom) => (
              <button
                key={nom}
                type="button"
                onClick={() => setBudget(nom)}
                className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
                  budget === nom
                    ? "bg-kelor-700 text-white shadow-sm"
                    : "bg-kelor-50 text-kelor-900 hover:bg-kelor-100"
                }`}
              >
                Rp {(nom / 1000).toFixed(0)}rb
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <input
              type="range"
              min={3000}
              max={20000}
              step={500}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-kelor-700"
              aria-label="Geser nominal budget"
            />
            <span className="shrink-0 rounded-xl bg-jingga-100 px-3 py-1.5 font-mono text-sm font-black text-jingga-700">
              Rp {budget.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* 2. Pilih Umur Anak */}
        <div>
          <label className="block text-sm font-extrabold text-neutral-900">
            2. Umur buah hati saat ini
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(["6-8", "9-11", "12-23"] as AgeGroup[]).map((ag) => (
              <button
                key={ag}
                type="button"
                onClick={() => setUsia(ag)}
                className={`rounded-xl py-2.5 text-xs font-bold ${
                  usia === ag
                    ? "bg-kelor-700 text-white"
                    : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                }`}
              >
                {AGE_GROUP_INFO[ag].label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Bahan yang sudah ada di rumah/kebun */}
        <div>
          <label className="block text-sm font-extrabold text-neutral-900">
            3. Centang bahan yang sudah ada di dapur / pekarangan (Gratis)
          </label>
          <p className="text-xs text-neutral-500">
            Bahan yang sudah ada di rumah tidak perlu dibeli di warung.
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {BAHAN_RUMAH_OPTIONS.map((item) => {
              const checked = punyaDiRumah.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleBahan(item.id)}
                  aria-pressed={checked}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                    checked
                      ? "border-kelor-700 bg-kelor-50 text-kelor-900"
                      : "border-neutral-200 bg-white text-neutral-600"
                  }`}
                >
                  <span>{checked ? "✅" : "⬜"}</span>
                  <span>
                    {item.ikon} {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Rekomendasi Paket Kombo Sehari penuh jika muat dalam budget */}
      {komboHarian && (
        <div className="rounded-3xl border-2 border-kelor-700 bg-gradient-to-br from-kelor-50 to-white p-5 shadow-sm">
          <span className="inline-block rounded-full bg-kelor-700 px-3 py-1 text-[11px] font-extrabold text-white">
            🎉 Hemat Maksimal! Dapat 2 Menu Sekaligus ({komboHarian.totalPorsi} Porsi Makan)
          </span>
          <h2 className="mt-2 text-base font-extrabold text-kelor-900">
            Dengan Rp {komboHarian.totalKombo.toLocaleString("id-ID")}, Ibu bisa masak 2 menu ini hari ini:
          </h2>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-white p-3 ring-1 ring-kelor-200">
              <p className="text-xs font-bold text-kelor-700">Menu 1 ({komboHarian.menu1.recipe.porsi} porsi)</p>
              <p className="font-extrabold text-neutral-900">
                {komboHarian.menu1.recipe.ikon} {komboHarian.menu1.recipe.judul}
              </p>
              <p className="text-xs text-neutral-600">
                Belanja warung: <b>Rp {komboHarian.menu1.totalBelanja.toLocaleString("id-ID")}</b>
              </p>
            </div>
            <div className="rounded-xl bg-white p-3 ring-1 ring-kelor-200">
              <p className="text-xs font-bold text-kelor-700">Menu 2 ({komboHarian.menu2.recipe.porsi} porsi)</p>
              <p className="font-extrabold text-neutral-900">
                {komboHarian.menu2.recipe.ikon} {komboHarian.menu2.recipe.judul}
              </p>
              <p className="text-xs text-neutral-600">
                Belanja warung: <b>Rp {komboHarian.menu2.totalBelanja.toLocaleString("id-ID")}</b>
              </p>
            </div>
          </div>
          <p className="mt-2 text-xs font-semibold text-kelor-900">
            Masih sisa uang belanja{" "}
            <b>Rp {(budget - komboHarian.totalKombo).toLocaleString("id-ID")}</b>!
          </p>
        </div>
      )}

      {/* Daftar Hasil Kalkulasi per Menu */}
      <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0 [&>h2]:lg:col-span-2">
        <h2 className="text-base font-extrabold text-neutral-900">
          Pilihan Menu Sesuai Budget ({rekomendasiMasuk.length} menu cukup,{" "}
          {calculated.length - rekomendasiMasuk.length} di atas budget)
        </h2>

        {calculated.map((item) => (
          <div
            key={item.recipe.slug}
            className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ${
              item.masukBudget ? "ring-kelor-200" : "opacity-65 ring-neutral-200"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-kelor-100 text-2xl">
                  {item.recipe.ikon}
                </span>
                <div>
                  <h3 className="font-extrabold text-neutral-900">{item.recipe.judul}</h3>
                  <p className="text-xs text-neutral-500">
                    Untuk {item.recipe.porsi} porsi · Protein {item.recipe.proteinGram}g · Zat Besi{" "}
                    {item.recipe.zatBesiMg}mg
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span
                  className={`inline-block rounded-xl px-3 py-1 font-mono text-sm font-black ${
                    item.masukBudget
                      ? "bg-kelor-100 text-kelor-900"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  Rp {item.totalBelanja.toLocaleString("id-ID")}
                </span>
                {item.hemat > 0 && (
                  <span className="mt-0.5 block text-[11px] font-semibold text-kelor-700">
                    Hemat Rp {item.hemat.toLocaleString("id-ID")} dari rumah
                  </span>
                )}
              </div>
            </div>

            {/* Rincian Belanja Warung vs Ambil di Rumah */}
            <div className="mt-3 rounded-xl bg-neutral-50 p-3 text-xs">
              <p className="font-bold text-neutral-700">Daftar Belanja Warung:</p>
              <ul className="mt-1 space-y-1">
                {item.rincian.map((b) => (
                  <li key={b.nama} className="flex items-center justify-between">
                    <span className={b.gratis ? "text-neutral-500 line-through" : "text-neutral-800"}>
                      • {b.nama} ({b.takaran})
                    </span>
                    <span className="font-mono font-semibold">
                      {b.gratis ? (
                        <span className="text-kelor-700">Rp 0 (di rumah)</span>
                      ) : (
                        `Rp ${b.biayaKeluar.toLocaleString("id-ID")}`
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-neutral-600">
                {item.masukBudget
                  ? `✅ Cukup! Sisa uang Rp ${item.sisaUang.toLocaleString("id-ID")}`
                  : `⚠️ Kurang Rp ${Math.abs(item.sisaUang).toLocaleString("id-ID")}`}
              </span>
              <Link
                href={`/resep/${item.recipe.slug}`}
                className="rounded-full bg-kelor-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-kelor-900"
              >
                Lihat Cara Masak →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
