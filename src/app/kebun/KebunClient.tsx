"use client";

import { useState, useSyncExternalStore } from "react";
import { GARDEN_GUIDES, type GardenPlantGuide } from "@/lib/kebun-data";

interface PlantedItem {
  uid: string;
  plantId: string;
  catatanLokasi: string;
  tanggalTanam: string; // YYYY-MM-DD
  doneSteps: number[];
  sudahPanen: boolean;
}

const STORAGE_KEY = "siceting_kebun_checklist_v1";

const DEFAULT_ITEMS: PlantedItem[] = [
  {
    uid: "demo-kelor",
    plantId: "kelor",
    catatanLokasi: "Sudut Pekarangan Rumah",
    tanggalTanam: "2026-11-05",
    doneSteps: [0, 1],
    sudahPanen: false,
  },
];

let listeners: Array<() => void> = [];
let cachedRaw: string | null = null;
let cachedParsed: PlantedItem[] = DEFAULT_ITEMS;

function subscribe(cb: () => void) {
  listeners.push(cb);
  return () => {
    listeners = listeners.filter((l) => l !== cb);
  };
}

function getSnapshot(): PlantedItem[] {
  if (typeof window === "undefined") return DEFAULT_ITEMS;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return DEFAULT_ITEMS;
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedParsed = JSON.parse(raw) as PlantedItem[];
    } catch {
      cachedParsed = DEFAULT_ITEMS;
    }
  }
  return cachedParsed;
}

function getServerSnapshot(): PlantedItem[] {
  return DEFAULT_ITEMS;
}

function saveItems(next: PlantedItem[]) {
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedParsed = next;
  window.localStorage.setItem(STORAGE_KEY, raw);
  for (const l of listeners) l();
}

export function KebunClient({ today }: { today: string }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [tab, setTab] = useState<"panduan" | "checklist">("panduan");
  const [selectedPlantId, setSelectedPlantId] = useState<string>(GARDEN_GUIDES[0].id);
  const [lokasi, setLokasi] = useState("");
  const [tglTanam, setTglTanam] = useState(today);

  const tambahKebun = (e: React.FormEvent) => {
    e.preventDefault();
    const baru: PlantedItem = {
      uid: `k-${Date.now()}`,
      plantId: selectedPlantId,
      catatanLokasi: lokasi.trim() || "Pekarangan / Ember Rumah",
      tanggalTanam: tglTanam || today,
      doneSteps: [0],
      sudahPanen: false,
    };
    saveItems([baru, ...items]);
    setLokasi("");
    setTab("checklist");
  };

  const toggleStep = (uid: string, idx: number) => {
    const next = items.map((it) => {
      if (it.uid !== uid) return it;
      const exists = it.doneSteps.includes(idx);
      const doneSteps = exists
        ? it.doneSteps.filter((s) => s !== idx)
        : [...it.doneSteps, idx];
      return { ...it, doneSteps };
    });
    saveItems(next);
  };

  const togglePanen = (uid: string) => {
    const next = items.map((it) =>
      it.uid === uid ? { ...it, sudahPanen: !it.sudahPanen } : it
    );
    saveItems(next);
  };

  const hapusItem = (uid: string) => {
    saveItems(items.filter((it) => it.uid !== uid));
  };

  return (
    <div className="space-y-5">
      {/* Tab Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-kelor-100">
        <button
          type="button"
          onClick={() => setTab("panduan")}
          className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
            tab === "panduan"
              ? "bg-kelor-700 text-white shadow-sm"
              : "text-neutral-700 hover:bg-kelor-50"
          }`}
        >
          📘 Panduan Tanam ({GARDEN_GUIDES.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("checklist")}
          className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
            tab === "checklist"
              ? "bg-kelor-700 text-white shadow-sm"
              : "text-neutral-700 hover:bg-kelor-50"
          }`}
        >
          ✅ Checklist Panen ({items.length})
        </button>
      </div>

      {tab === "panduan" ? (
        <div className="space-y-4">
          {GARDEN_GUIDES.map((g) => (
            <GuideCard
              key={g.id}
              guide={g}
              onStartPlant={() => {
                setSelectedPlantId(g.id);
                setTab("checklist");
              }}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Form Tambah Tanaman Keluarga */}
          <form
            onSubmit={tambahKebun}
            className="space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100"
          >
            <h2 className="text-base font-extrabold text-kelor-900">
              + Catat Tanaman Kebun Gizi Baru
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">
                  Pilih Tanaman / Budidaya
                </label>
                <select
                  value={selectedPlantId}
                  onChange={(e) => setSelectedPlantId(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm font-semibold"
                >
                  {GARDEN_GUIDES.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.ikon} {g.nama} ({g.durasiPanenHari} hari)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-600">
                  Tanggal Mulai Tanam
                </label>
                <input
                  type="date"
                  value={tglTanam}
                  onChange={(e) => setTglTanam(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-600">
                Lokasi di Rumah (opsional)
              </label>
              <input
                type="text"
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                placeholder="Misal: Ember Samping Dapur / Pekarangan Depan"
                className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-kelor-700 py-3 text-sm font-extrabold text-white shadow hover:bg-kelor-900"
            >
              Mulai Pantau & Buat Checklist Panen
            </button>
          </form>

          {/* Daftar Checklist Aktif */}
          <div className="space-y-3">
            {items.map((it) => {
              const guide =
                GARDEN_GUIDES.find((g) => g.id === it.plantId) ?? GARDEN_GUIDES[0];
              const umurHari = Math.max(
                0,
                Math.floor(
                  (Date.parse(today) - Date.parse(it.tanggalTanam)) / 86400000
                )
              );
              const sisaHari = Math.max(0, guide.durasiPanenHari - umurHari);
              const pct = Math.min(
                100,
                Math.round((umurHari / guide.durasiPanenHari) * 100)
              );

              return (
                <div
                  key={it.uid}
                  className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ${
                    it.sudahPanen ? "ring-kelor-500 bg-kelor-50/40" : "ring-neutral-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-kelor-100 text-2xl">
                        {guide.ikon}
                      </span>
                      <div>
                        <h3 className="font-extrabold text-neutral-900">
                          {guide.nama}
                        </h3>
                        <p className="text-xs text-neutral-500">
                          📍 {it.catatanLokasi} · Ditanam {it.tanggalTanam}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => hapusItem(it.uid)}
                      className="text-xs font-semibold text-neutral-400 hover:text-red-600"
                    >
                      Hapus
                    </button>
                  </div>

                  {/* Bar Estimasi Panen */}
                  <div className="mt-3 rounded-xl bg-neutral-50 p-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-kelor-900">
                        Hari ke-{umurHari} dari target {guide.durasiPanenHari} hari
                      </span>
                      <span className="text-jingga-700">
                        {it.sudahPanen
                          ? "🎉 Sudah Dipanen!"
                          : sisaHari === 0
                          ? "✅ Siap Panen Hari Ini!"
                          : `${sisaHari} hari lagi panen`}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
                      <div
                        className="h-full rounded-full bg-kelor-700 transition-all"
                        style={{ width: `${it.sudahPanen ? 100 : pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Langkah Checklist */}
                  <div className="mt-3 space-y-1.5">
                    <p className="text-xs font-bold text-neutral-700">
                      Checklist Tahapan & Panen:
                    </p>
                    {guide.checklistPerawatan.map((step, idx) => {
                      const done = it.doneSteps.includes(idx);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleStep(it.uid, idx)}
                          className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                            done
                              ? "border-kelor-300 bg-kelor-50 text-kelor-900 line-through"
                              : "border-neutral-200 bg-white text-neutral-800"
                          }`}
                        >
                          <span>{done ? "✅" : "⬜"}</span>
                          <span>{step}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => togglePanen(it.uid)}
                      className={`rounded-xl px-4 py-2 text-xs font-extrabold ${
                        it.sudahPanen
                          ? "bg-neutral-200 text-neutral-700"
                          : "bg-jingga-500 text-white shadow-sm"
                      }`}
                    >
                      {it.sudahPanen ? "Batalkan Status Panen" : "🌾 Tandai Sudah Panen"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function GuideCard({
  guide,
  onStartPlant,
}: {
  guide: GardenPlantGuide;
  onStartPlant: () => void;
}) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-kelor-100">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-kelor-100 text-3xl">
            {guide.ikon}
          </div>
          <div>
            <span className="rounded-full bg-kelor-100 px-2.5 py-0.5 text-[11px] font-bold text-kelor-900">
              ⏱️ Panen ±{guide.durasiPanenHari} Hari
            </span>
            <h2 className="mt-1 text-lg font-extrabold text-neutral-900">
              {guide.nama}
            </h2>
            <p className="text-xs text-neutral-600">
              <b>Media:</b> {guide.mediaTanam} · <b>Air:</b> {guide.kebutuhanAir}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-xl bg-kelor-50 p-3 text-xs text-kelor-900">
        <b>💪 Manfaat Gizi Keluarga:</b> {guide.manfaatGizi}
      </div>

      <div className="mt-3 space-y-2 text-xs text-neutral-700">
        <p className="font-extrabold text-neutral-900">Alat & Bahan Sederhana:</p>
        <ul className="list-disc space-y-1 pl-5">
          {guide.alatBahan.map((ab) => (
            <li key={ab}>{ab}</li>
          ))}
        </ul>

        <p className="pt-1 font-extrabold text-neutral-900">Langkah Menanam:</p>
        <ol className="list-decimal space-y-1.5 pl-5">
          {guide.langkahTanam.map((lt, idx) => (
            <li key={idx}>{lt}</li>
          ))}
        </ol>
      </div>

      <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
        <b>☀️ Tips Tahan Kemarau Gunungkidul:</b> {guide.tipsMusimKering}
      </div>

      <button
        type="button"
        onClick={onStartPlant}
        className="mt-4 w-full rounded-xl bg-kelor-700 py-2.5 text-xs font-extrabold text-white hover:bg-kelor-900"
      >
        + Tambahkan ke Checklist Tanam Rumah Saya
      </button>
    </div>
  );
}
