"use client";

import { useActionState, useState } from "react";
import { simpanPengukuran, hubungkanOrtu, type SimpleState } from "@/app/actions";
import { GrowthChart } from "@/components/GrowthChart";
import { ageInMonths, expectedMethod, type MeasureMethod, type Sex } from "@/lib/who/zscore";

const input =
  "w-full rounded-xl border border-kelor-200 bg-white/80 px-3 py-2.5 text-base outline-none focus:border-kelor-700 focus:ring-2 focus:ring-kelor-200";

export function PengukuranForm({
  childId,
  birthDate,
  today,
}: {
  childId: string;
  birthDate: string;
  today: string;
}) {
  const [state, action, pending] = useActionState<SimpleState, FormData>(simpanPengukuran, {});
  const [tanggal, setTanggal] = useState(today);
  const [metode, setMetode] = useState<MeasureMethod | "">("");
  const age = ageInMonths(birthDate, tanggal);
  const saran: MeasureMethod = Number.isFinite(age) && age >= 0 ? expectedMethod(age) : "berdiri";
  const cara = metode || saran;

  return (
    <form action={action} className="space-y-3 glass p-4">
      <h2 className="text-lg font-extrabold text-kelor-900">Tambah pengukuran</h2>
      <input type="hidden" name="child_id" value={childId} />
      <input type="hidden" name="cara" value={cara} />
      <div>
        <label htmlFor="tgl" className="mb-1 block text-sm font-semibold text-neutral-700">
          Tanggal ukur
        </label>
        <input
          id="tgl"
          name="tanggal"
          type="date"
          value={tanggal}
          max={today}
          onChange={(e) => setTanggal(e.target.value)}
          className={input}
          required
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="bb" className="mb-1 block text-sm font-semibold text-neutral-700">
            Berat (kg)
          </label>
          <input id="bb" name="berat" inputMode="decimal" placeholder="9,5" className={input} required />
        </div>
        <div>
          <label htmlFor="tb" className="mb-1 block text-sm font-semibold text-neutral-700">
            Tinggi / panjang (cm)
          </label>
          <input id="tb" name="tinggi" inputMode="decimal" placeholder="75,5" className={input} required />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="lk" className="mb-1 block text-sm font-semibold text-neutral-700">
            Lingkar kepala (cm) <span className="font-normal text-neutral-500">opsional</span>
          </label>
          <input id="lk" name="lk" inputMode="decimal" placeholder="46,5" className={input} />
        </div>
        <div>
          <label htmlFor="lila" className="mb-1 block text-sm font-semibold text-neutral-700">
            LILA (cm) <span className="font-normal text-neutral-500">opsional</span>
          </label>
          <input id="lila" name="lila" inputMode="decimal" placeholder="14,5" className={input} />
        </div>
      </div>
      <p className="-mt-1 text-xs text-neutral-500">
        LK dan LILA hanya data pelengkap. Status stunting tetap dihitung dari tinggi menurut umur. LILA dinilai
        untuk usia 6-59 bulan.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["berbaring", "Berbaring"],
            ["berdiri", "Berdiri"],
          ] as const
        ).map(([v, t]) => (
          <button
            key={v}
            type="button"
            aria-pressed={cara === v}
            onClick={() => setMetode(v)}
            className={`rounded-xl border-2 px-3 py-2 text-sm font-bold ${
              cara === v ? "border-kelor-700 bg-kelor-100 text-kelor-900" : "border-neutral-300 text-neutral-600"
            }`}
          >
            {t}
            {saran === v ? " (sesuai umur)" : ""}
          </button>
        ))}
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.error}
        </p>
      )}
      {state.ok && <p className="rounded-lg bg-kelor-50 px-3 py-2 text-sm text-kelor-900">{state.ok}</p>}
      <button
        disabled={pending}
        className="w-full rounded-full bg-kelor-700 px-4 py-3 font-extrabold text-white disabled:opacity-60"
      >
        {pending ? "Menyimpan..." : "Simpan"}
      </button>
    </form>
  );
}

export function HubungkanForm({ childId }: { childId: string }) {
  const [state, action, pending] = useActionState<SimpleState, FormData>(hubungkanOrtu, {});
  return (
    <form action={action} className="space-y-2 glass p-4">
      <h2 className="text-base font-extrabold">Hubungkan ke akun orang tua</h2>
      <input type="hidden" name="child_id" value={childId} />
      <div className="flex gap-2">
        <input name="kode_ortu" placeholder="ID orang tua, mis. CR-0002" className={input} required />
        <button disabled={pending} className="rounded-full bg-kelor-700 px-4 font-bold text-white disabled:opacity-60">
          Hubungkan
        </button>
      </div>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.ok && <p className="text-sm text-kelor-900">{state.ok}</p>}
    </form>
  );
}

export function RiwayatChart({
  sex,
  tinggi,
  berat,
}: {
  sex: Sex;
  tinggi: { month: number; value: number }[];
  berat: { month: number; value: number }[];
}) {
  const [tab, setTab] = useState<"tbu" | "bbu">("tbu");
  return (
    <div className="glass p-4">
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
      <GrowthChart indicator={tab} sex={sex} points={tab === "tbu" ? tinggi : berat} />
      <p className="mt-1 text-xs text-neutral-500">
        Titik biru = pengukuran anak tiap bulan. Garis hijau = median WHO; di bawah garis oranye (-2 SD) berarti{" "}
        {tab === "tbu" ? "stunting" : "berat kurang"}.
      </p>
    </div>
  );
}
