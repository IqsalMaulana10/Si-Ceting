"use client";

import { useMemo, useState, useTransition } from "react";
import { simpanBanyak, type BulkRow } from "@/app/actions";
import { LilaBadge, StatusBadge, umurLabel } from "@/components/StatusBadge";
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
  "w-full rounded-lg border border-kelor-200 bg-white/80 px-2 py-2 text-base outline-none focus:border-kelor-700";

export function BulkInput({ anak, today }: { anak: BulkChild[]; today: string }) {
  const [tanggal, setTanggal] = useState(today);
  const [vals, setVals] = useState<Record<string, { bb: string; tb: string; lk: string; lila: string }>>({});
  const [hasil, setHasil] = useState<Record<string, MeasureResult>>({});
  const [pesan, setPesan] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const filled = useMemo(
    () => anak.filter((a) => (vals[a.id]?.bb ?? "").trim() && (vals[a.id]?.tb ?? "").trim()),
    [anak, vals],
  );

  const set = (id: string, k: "bb" | "tb" | "lk" | "lila", v: string) => {
    setVals((s) => ({
      ...s,
      [id]: { bb: s[id]?.bb ?? "", tb: s[id]?.tb ?? "", lk: s[id]?.lk ?? "", lila: s[id]?.lila ?? "", [k]: v },
    }));
    setHasil((h) => {
      if (!h[id]) return h;
      const { [id]: _drop, ...rest } = h;
      void _drop;
      return rest;
    });
  };

  const simpan = () => {
    setPesan(null);
    // LK/LILA opsional: kosong -> null, bukan angka -> tolak sebelum dikirim.
    const opt = (s: string | undefined) => {
      const t = (s ?? "").trim();
      return t === "" ? null : parseFloat(t.replace(",", "."));
    };
    const bukanAngka = filled.some((a) => {
      const lk = opt(vals[a.id]?.lk);
      const la = opt(vals[a.id]?.lila);
      return (lk !== null && !Number.isFinite(lk)) || (la !== null && !Number.isFinite(la));
    });
    if (bukanAngka) {
      setPesan("LK dan LILA harus berupa angka (atau dikosongkan).");
      return;
    }
    const rows: BulkRow[] = filled.map((a) => {
      const age = ageInMonths(a.lahir, tanggal);
      return {
        childId: a.id,
        beratKg: parseFloat(vals[a.id].bb.replace(",", ".")),
        tinggiCm: parseFloat(vals[a.id].tb.replace(",", ".")),
        cara: Number.isFinite(age) && age >= 0 ? expectedMethod(age) : "berdiri",
        lkCm: opt(vals[a.id].lk),
        lilaCm: opt(vals[a.id].lila),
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
      <div className="glass p-4">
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
          Isi berat (kg) dan tinggi (cm) anak yang hadir saja. Baris kosong dilewati. LK dan LILA (cm)
          boleh dikosongkan; LILA dinilai untuk usia 6-59 bulan. Cara ukur otomatis: &lt; 24 bulan
          berbaring, 24 bulan ke atas berdiri.
        </p>
      </div>

      <ul className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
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
                <input
                  inputMode="decimal"
                  placeholder="LK (cm) opsional"
                  aria-label={`Lingkar kepala ${a.nama}`}
                  value={vals[a.id]?.lk ?? ""}
                  onChange={(e) => set(a.id, "lk", e.target.value)}
                  className={cell}
                />
                <input
                  inputMode="decimal"
                  placeholder="LILA (cm) opsional"
                  aria-label={`LILA ${a.nama}`}
                  value={vals[a.id]?.lila ?? ""}
                  onChange={(e) => set(a.id, "lila", e.target.value)}
                  className={cell}
                />
              </div>
              {r && (
                <p className={`mt-2 text-sm ${r.ok ? "text-kelor-900" : "text-red-700"}`}>
                  {r.ok ? (
                    <>
                      ✓ Tersimpan <StatusBadge status={r.status} /> (z {r.zTbu})
                      {r.lila && r.lila !== "normal" && (
                        <>
                          {" "}
                          <LilaBadge kategori={r.lila} />
                        </>
                      )}
                    </>
                  ) : (
                    `✗ ${r.error}`
                  )}
                </p>
              )}
            </li>
          );
        })}
        {anak.length === 0 && <li className="text-sm lg:col-span-2 text-neutral-500">Belum ada anak terdaftar di dusun ini.</li>}
      </ul>

      <div className="sticky bottom-20 z-10 lg:bottom-4 space-y-2 rounded-2xl bg-white/95 p-3 shadow-lg ring-1 ring-kelor-100 backdrop-blur">
        {pesan && <p className="text-sm font-semibold text-kelor-900">{pesan}</p>}
        <button
          onClick={simpan}
          disabled={pending || filled.length === 0}
          className="w-full rounded-full bg-kelor-700 px-4 py-3.5 text-lg font-extrabold text-white disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : `Simpan ${filled.length} anak`}
        </button>
      </div>
    </div>
  );
}
