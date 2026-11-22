"use client";

import { useMemo, useState } from "react";
import { GrowthChart } from "@/components/GrowthChart";
import { DISCLAIMER } from "@/lib/constants";
import {
  assess,
  expectedMethod,
  ageInMonths,
  LABEL,
  STATUS_LABEL,
  type MeasureMethod,
  type Sex,
  type StatusStunting,
} from "@/lib/who/zscore";

const STATUS_STYLE: Record<StatusStunting, { box: string; emoji: string; saran: string[] }> = {
  normal: {
    box: "border-status-normal bg-kelor-50 text-kelor-900",
    emoji: "😊",
    saran: [
      "Pertahankan! Terus datang ke Posyandu setiap bulan untuk menimbang dan mengukur.",
      "Berikan makanan bergizi seimbang: karbohidrat, protein hewani (telur, ikan lele), sayur, dan buah.",
    ],
  },
  waspada: {
    box: "border-status-waspada bg-amber-50 text-amber-900",
    emoji: "🙂",
    saran: [
      "Anak berisiko stunting. Tambah protein hewani setiap hari (telur, ikan, hati ayam) dan sayur hijau seperti daun kelor.",
      "Timbang dan ukur lagi bulan depan di Posyandu.",
      "Bicarakan dengan kader atau bidan desa untuk saran makanan yang sesuai.",
    ],
  },
  stunting: {
    box: "border-status-stunting bg-orange-50 text-orange-900",
    emoji: "😟",
    saran: [
      "Tinggi badan anak di bawah standar umurnya (stunting). Segera periksakan ke bidan atau puskesmas untuk dipastikan.",
      "Berikan makanan padat gizi dengan protein hewani setiap hari, dan jangan lewatkan jadwal Posyandu.",
      "Ini bisa diperbaiki dengan gizi dan pendampingan yang tepat. Jangan menunda.",
    ],
  },
  stunting_berat: {
    box: "border-status-berat bg-red-50 text-red-900",
    emoji: "😢",
    saran: [
      "Tinggi badan anak jauh di bawah standar (sangat pendek). Segera bawa ke puskesmas atau bidan untuk pemeriksaan lanjutan.",
      "Pastikan tinggi, berat, dan tanggal lahir yang dimasukkan sudah benar.",
    ],
  },
};

export function CekForm() {
  const [nama, setNama] = useState("");
  const [sex, setSex] = useState<Sex | "">("");
  const [lahir, setLahir] = useState("");
  const [ukur, setUkur] = useState("");
  const [berat, setBerat] = useState("");
  const [tinggi, setTinggi] = useState("");
  const [metode, setMetode] = useState<MeasureMethod | "">("");
  const [futureError, setFutureError] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [tab, setTab] = useState<"tbu" | "bbu">("tbu");

  const todayIso = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const age = lahir && ukur ? ageInMonths(lahir, ukur) : NaN;
  const suggested: MeasureMethod | null = Number.isFinite(age) && age >= 0 ? expectedMethod(age) : null;
  const metodeFinal: MeasureMethod = metode || suggested || "berdiri";

  const beratNum = parseFloat(berat.replace(",", "."));
  const tinggiNum = parseFloat(tinggi.replace(",", "."));

  const errors: string[] = [];
  if (!sex) errors.push("Pilih jenis kelamin anak.");
  if (!lahir) errors.push("Isi tanggal lahir anak.");
  if (!ukur) errors.push("Isi tanggal pengukuran.");
  if (!(beratNum > 0)) errors.push("Isi berat badan (kg).");
  if (!(tinggiNum > 0)) errors.push("Isi tinggi/panjang badan (cm).");
  if (futureError) errors.push("Tanggal tidak boleh di masa depan.");

  const result = useMemo(() => {
    if (!submitted || errors.length > 0 || !sex) return null;
    return assess({
      sex,
      birthDate: lahir,
      measureDate: ukur,
      weightKg: beratNum,
      heightCm: tinggiNum,
      method: metodeFinal,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, sex, lahir, ukur, beratNum, tinggiNum, metodeFinal]);

  const input =
    "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-kelor-700 focus:ring-2 focus:ring-kelor-200";
  const label = "mb-1 block text-sm font-semibold text-neutral-700";

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setFutureError(lahir > todayIso() || ukur > todayIso());
          setSubmitted(true);
        }}
        className="space-y-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100"
      >
        <div>
          <label className={label} htmlFor="nama">
            Nama anak <span className="font-normal text-neutral-400">(boleh dikosongkan)</span>
          </label>
          <input id="nama" className={input} value={nama} onChange={(e) => setNama(e.target.value)} />
        </div>

        <fieldset>
          <legend className={label}>Jenis kelamin</legend>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ["L", "👦 Laki-laki"],
                ["P", "👧 Perempuan"],
              ] as const
            ).map(([v, t]) => (
              <button
                key={v}
                type="button"
                onClick={() => setSex(v)}
                aria-pressed={sex === v}
                className={`rounded-xl border-2 px-4 py-3 text-base font-bold ${
                  sex === v
                    ? "border-kelor-700 bg-kelor-100 text-kelor-900"
                    : "border-neutral-300 bg-white text-neutral-600"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="lahir">
              Tanggal lahir
            </label>
            <input
              id="lahir"
              type="date"
              className={input}
              value={lahir}
              onChange={(e) => setLahir(e.target.value)}
            />
          </div>
          <div>
            <label className={label} htmlFor="ukur">
              Tanggal ukur{" "}
              <button
                type="button"
                onClick={() => setUkur(todayIso())}
                className="ml-1 rounded-full bg-kelor-100 px-2 py-0.5 text-xs font-bold text-kelor-900"
              >
                Hari ini
              </button>
            </label>
            <input
              id="ukur"
              type="date"
              className={input}
              value={ukur}
              onChange={(e) => setUkur(e.target.value)}
            />
          </div>
        </div>

        {Number.isFinite(age) && age >= 0 && (
          <p className="rounded-lg bg-kelor-50 px-3 py-2 text-sm text-kelor-900">
            Umur anak: <b>{age} bulan</b>
            {age > 60 && " (di luar rentang 0 sampai 60 bulan)"}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="berat">
              Berat badan (kg)
            </label>
            <input
              id="berat"
              inputMode="decimal"
              placeholder="contoh 9,5"
              className={input}
              value={berat}
              onChange={(e) => setBerat(e.target.value)}
            />
          </div>
          <div>
            <label className={label} htmlFor="tinggi">
              Tinggi / panjang (cm)
            </label>
            <input
              id="tinggi"
              inputMode="decimal"
              placeholder="contoh 75,5"
              className={input}
              value={tinggi}
              onChange={(e) => setTinggi(e.target.value)}
            />
          </div>
        </div>

        <fieldset>
          <legend className={label}>
            Cara mengukur{" "}
            {suggested && (
              <span className="font-normal text-neutral-400">
                (umur ini seharusnya {suggested === "berbaring" ? "berbaring" : "berdiri"})
              </span>
            )}
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ["berbaring", "Berbaring (panjang)"],
                ["berdiri", "Berdiri (tinggi)"],
              ] as const
            ).map(([v, t]) => (
              <button
                key={v}
                type="button"
                onClick={() => setMetode(v)}
                aria-pressed={metodeFinal === v}
                className={`rounded-xl border-2 px-3 py-2.5 text-sm font-bold ${
                  metodeFinal === v
                    ? "border-kelor-700 bg-kelor-100 text-kelor-900"
                    : "border-neutral-300 bg-white text-neutral-600"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </fieldset>

        {submitted && errors.length > 0 && (
          <ul className="list-disc space-y-1 rounded-lg bg-red-50 px-8 py-3 text-sm text-red-800">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}

        <button
          type="submit"
          className="w-full rounded-2xl bg-kelor-700 px-4 py-4 text-lg font-extrabold text-white shadow hover:bg-kelor-900"
        >
          Cek Sekarang
        </button>
      </form>

      {result && (
        <section aria-live="polite" className="space-y-4">
          {result.warnings.length > 0 && (
            <ul className="space-y-1 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
              {result.warnings.map((w) => (
                <li key={w}>⚠️ {w}</li>
              ))}
            </ul>
          )}

          {result.status && result.zTbu !== null && (
            <div className={`rounded-2xl border-2 p-5 ${STATUS_STYLE[result.status].box}`}>
              <p className="text-sm font-semibold opacity-80">
                {nama ? `Hasil untuk ${nama}` : "Hasil pengecekan"} · {result.ageMonths} bulan
              </p>
              <p className="mt-1 text-3xl font-extrabold">
                {STATUS_STYLE[result.status].emoji} {STATUS_LABEL[result.status]}
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {STATUS_STYLE[result.status].saran.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100">
            <h2 className="mb-2 text-base font-extrabold text-kelor-900">Rincian (standar WHO)</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-neutral-500">
                  <th className="py-1 font-semibold">Indikator</th>
                  <th className="py-1 font-semibold">Z-score</th>
                  <th className="py-1 font-semibold">Kategori</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                <tr>
                  <td className="py-2">Tinggi menurut umur (TB/U)</td>
                  <td className="py-2 font-mono">{result.zTbu ?? "-"}</td>
                  <td className="py-2 font-semibold">{result.tbu ? LABEL[result.tbu] : "-"}</td>
                </tr>
                <tr>
                  <td className="py-2">Berat menurut umur (BB/U)</td>
                  <td className="py-2 font-mono">{result.zBbu ?? "-"}</td>
                  <td className="py-2 font-semibold">{result.bbu ? LABEL[result.bbu] : "-"}</td>
                </tr>
                <tr>
                  <td className="py-2">Berat menurut tinggi (BB/TB)</td>
                  <td className="py-2 font-mono">{result.zBbtb ?? "-"}</td>
                  <td className="py-2 font-semibold">{result.bbtb ? LABEL[result.bbtb] : "-"}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {sex && (
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100">
              <div className="mb-2 flex gap-2">
                {(
                  [
                    ["tbu", "Grafik Tinggi"],
                    ["bbu", "Grafik Berat"],
                  ] as const
                ).map(([k, t]) => (
                  <button
                    key={k}
                    onClick={() => setTab(k)}
                    className={`rounded-full px-4 py-1.5 text-sm font-bold ${
                      tab === k ? "bg-kelor-700 text-white" : "bg-kelor-50 text-kelor-900"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <GrowthChart
                indicator={tab}
                sex={sex}
                points={[
                  {
                    month: result.ageMonths,
                    value: tab === "tbu" ? result.heightUsedCm : beratNum,
                  },
                ]}
              />
              <p className="mt-1 text-xs text-neutral-500">
                Titik biru = anak. Garis hijau = median WHO. Di bawah garis oranye (-2 SD) berarti{" "}
                {tab === "tbu" ? "stunting" : "berat kurang"}.
              </p>
            </div>
          )}

          <p className="rounded-xl bg-neutral-100 px-4 py-3 text-xs text-neutral-600">{DISCLAIMER}</p>
          <p className="text-center text-xs text-neutral-500">
            Data di halaman ini tidak disimpan. Untuk menyimpan riwayat anak, minta akun ke kader
            atau admin desa.
          </p>
        </section>
      )}
    </div>
  );
}


