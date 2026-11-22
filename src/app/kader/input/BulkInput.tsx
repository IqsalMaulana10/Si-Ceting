"use client";

import { useMemo, useState, useTransition } from "react";
import { simpanBanyak, type BulkRow } from "@/app/actions";
import { StatusBadge, umurLabel } from "@/components/StatusBadge";
import { ageInMonths, expectedMethod } from "@/lib/who/zscore";
import type { MeasureResult } from "@/lib/pengukuran";

export interface BulkChild {
  id: string;
  nama: string;
  jk: "L" | "P";
  lahir: string;
  prev: string | null;
}

const cell =
  "w-full rounded-lg border border-neutral-300 bg-white px-2 py-2 text-base outline-none focus:border-kelor-700";

export function BulkInput({ anak, today }: { anak: BulkChild[]; today: string }) {
  const [tanggal, setTanggal] = useState(today);
  const [vals, setVals] = useState<Record<string, { bb: string; tb: string }>>({});
  const [hasil, setHasil] = useState<Record<string, MeasureResult>>({});
  const [pesan, setPesan] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const filled = useMemo(
    () => anak.filter((a) => (vals[a.id]?.bb ?? "").trim() && (vals[a.id]?.tb ?? "").trim()),
    [anak, vals],
  );

  const set = (id: string, k: "bb" | "tb", v: string) => {
    setVals((s) => ({ ...s, [id]: { bb: s[id]?.bb ?? "", tb: s[id]?.tb ?? "", [k]: v } }));
    setHasil((h) => {
      if (!h[id]) return h;
      const { [id]: _drop, ...rest } = h;
      void _drop;
      return rest;
    });
  };

  const simpan = () => {
    setPesan(null);
    const rows: BulkRow[] = filled.map((a) => {
      const age = ageInMonths(a.lahir, tanggal);
      return {
        childId: a.id,
        beratKg: parseFloat(vals[a.id].bb.replace(",", ".")),
        tinggiCm: parseFloat(vals[a.id].tb.replace(",", ".")),
        cara: Number.isFinite(age) && age >= 0 ? expectedMethod(age) : "berdiri",
      };
    });
    start(async () => {
      try {
        const res = await simpanBanyak(tanggal, rows);
        setHasil(res);
        const ok = Object.values(res).filter((r) => r.ok).length;
        const gagal = rows.length - ok;
        setPesan(`${ok} tersimpan${gagal ? `, ${gagal} gagal (lihat keterangan merah)` : ""}.`);
        // kosongkan baris yang sukses
        setVals((s) => {
          const n = { ...s };
          for (const [id, r] of Object.entries(res)) if (r.ok) delete n[id];
          return n;
        });
      } catch (e) {
        setPesan(e instanceof Error ? e.message : "Gagal menyimpan.");
      }
    });
  };

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100">
        <label htmlFor="tgl" className="mb-1 block text-sm font-semibold text-neutral-700">
          Tanggal posyandu / pengukuran
        </label>
        <input
          id="tgl"
          type="date"
          value={tanggal}
          max={today}
          onChange={(e) => setTanggal(e.target.value)}
          className={cell}
        />
        <p className="mt-2 text-xs text-neutral-500">
          Isi berat (kg) dan tinggi (cm) anak yang hadir saja. Baris kosong dilewati. Cara ukur
          otomatis: &lt; 24 bulan berbaring, 24 bulan ke atas berdiri.
        </p>
      </div>

      <ul className="space-y-2">
        {anak.map((a) => {
          const age = ageInMonths(a.lahir, tanggal);
          const r = hasil[a.id];
          return (
            <li
              key={a.id}
              className={`rounded-2xl bg-white p-3 shadow-sm ring-1 ${
                r ? (r.ok ? "ring-kelor-500" : "ring-red-400") : "ring-neutral-100"
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-bold">
                  {a.jk === "L" ? "👦" : "👧"} {a.nama}
                </span>
                <span className="text-xs text-neutral-500">
                  {Number.isFinite(age) && age >= 0 ? umurLabel(age) : "-"}
                  {a.prev ? ` · lalu ${a.prev}` : ""}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  inputMode="decimal"
                  placeholder="BB (kg)"
                  aria-label={`Berat ${a.nama}`}
                  value={vals[a.id]?.bb ?? ""}
                  onChange={(e) => set(a.id, "bb", e.target.value)}
                  className={cell}
                />
                <input
                  inputMode="decimal"
                  placeholder="TB/PB (cm)"
                  aria-label={`Tinggi ${a.nama}`}
                  value={vals[a.id]?.tb ?? ""}
                  onChange={(e) => set(a.id, "tb", e.target.value)}
                  className={cell}
                />
              </div>
              {r && (
                <p className={`mt-2 text-sm ${r.ok ? "text-kelor-900" : "text-red-700"}`}>
                  {r.ok ? (
                    <>
                      ✓ Tersimpan <StatusBadge status={r.status} /> (z {r.zTbu})
                    </>
                  ) : (
                    `✗ ${r.error}`
                  )}
                </p>
              )}
            </li>
          );
        })}
        {anak.length === 0 && <li className="text-sm text-neutral-500">Belum ada anak terdaftar di dusun ini.</li>}
      </ul>

      <div className="sticky bottom-20 z-10 space-y-2 rounded-2xl bg-white/95 p-3 shadow-lg ring-1 ring-kelor-100 backdrop-blur">
        {pesan && <p className="text-sm font-semibold text-kelor-900">{pesan}</p>}
        <button
          onClick={simpan}
          disabled={pending || filled.length === 0}
          className="w-full rounded-xl bg-kelor-700 px-4 py-3.5 text-lg font-extrabold text-white disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : `Simpan ${filled.length} anak`}
        </button>
      </div>
    </div>
  );
}
