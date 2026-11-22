"use client";

import { useActionState, useState, useTransition } from "react";
import { DUSUN } from "@/lib/constants";
import {
  buildWaReminderUrl,
  type PosyanduScheduleItem,
} from "@/lib/posyandu-data";
import {
  simpanAbsensiPosyandu,
  simpanJadwalPosyandu,
  type PosyanduActionState,
} from "./actions";

export interface AbsensiChildItem {
  id: string;
  nama: string;
  jk: "L" | "P";
  dusun: string;
  namaIbu: string | null;
}

export interface RiwayatAbsensiItem {
  id: number;
  dusun: string;
  tanggal: string;
  jumlahHadir: number;
  totalAnakDusun: number;
  kaderHadir: number;
  menuPmt: string;
  dicatatOleh: string;
}

const inputCls =
  "w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-kelor-700";

function formatTanggalLengkap(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const bln = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  return `${d} ${bln[(m || 1) - 1]} ${y}`;
}

export function PosyanduClient({
  schedules,
  isStaff,
  lockedDusun,
  childrenList,
  riwayatAbsensi,
  today,
}: {
  schedules: PosyanduScheduleItem[];
  isStaff: boolean;
  lockedDusun: string | null;
  childrenList: AbsensiChildItem[];
  riwayatAbsensi: RiwayatAbsensiItem[];
  today: string;
}) {
  const [tab, setTab] = useState<"jadwal" | "absensi" | "kelola">("jadwal");
  const [filterDusun, setFilterDusun] = useState<string>(lockedDusun ?? "");

  // State untuk Absensi Digital Kader
  const [absenDusun, setAbsenDusun] = useState<string>(
    lockedDusun ?? DUSUN[0]
  );
  const [absenTanggal, setAbsenTanggal] = useState<string>(today);
  const [kaderHadir, setKaderHadir] = useState<number>(5);
  const [menuPmt, setMenuPmt] = useState<string>(
    "Bubur Daun Kelor & Telur Rebus"
  );
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [absenMsg, setAbsenMsg] = useState<{
    ok?: boolean;
    text: string;
  } | null>(null);
  const [pendingAbsen, startAbsen] = useTransition();

  // Form kelola jadwal
  const [jadwalState, jadwalAction, pendingJadwal] = useActionState<
    PosyanduActionState,
    FormData
  >(simpanJadwalPosyandu, {});

  const visibleSchedules = filterDusun
    ? schedules.filter((s) => s.dusun === filterDusun)
    : schedules;

  const anakDiDusunAbsen = childrenList.filter((c) => c.dusun === absenDusun);

  const toggleHadir = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const pilihSemua = () => {
    const next: Record<string, boolean> = { ...checkedIds };
    for (const c of anakDiDusunAbsen) next[c.id] = true;
    setCheckedIds(next);
  };

  const submitAbsensi = () => {
    setAbsenMsg(null);
    const hadirIds = anakDiDusunAbsen
      .filter((c) => checkedIds[c.id])
      .map((c) => c.id);

    startAbsen(async () => {
      const res = await simpanAbsensiPosyandu({
        dusun: absenDusun,
        tanggal: absenTanggal,
        hadirChildIds: hadirIds,
        totalAnakDusun: anakDiDusunAbsen.length,
        kaderHadir,
        menuPmt,
      });
      if (res.ok) {
        setAbsenMsg({
          ok: true,
          text: `Absensi Posyandu Dusun ${absenDusun} (${hadirIds.length} balita & ${kaderHadir} kader hadir) berhasil disimpan!`,
        });
      } else {
        setAbsenMsg({
          ok: false,
          text: res.error ?? "Gagal menyimpan absensi.",
        });
      }
    });
  };

  return (
    <div className="space-y-5">
      {/* Navigasi Tab (Khusus Kader/Bidan/Desa/Admin muncul tab Absensi & Kelola Jadwal) */}
      {isStaff && (
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-kelor-100">
          <button
            type="button"
            onClick={() => setTab("jadwal")}
            className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
              tab === "jadwal"
                ? "bg-kelor-700 text-white"
                : "text-neutral-700 hover:bg-kelor-50"
            }`}
          >
            📅 Jadwal & WA
          </button>
          <button
            type="button"
            onClick={() => setTab("absensi")}
            className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
              tab === "absensi"
                ? "bg-kelor-700 text-white"
                : "text-neutral-700 hover:bg-kelor-50"
            }`}
          >
            📋 Absensi Digital
          </button>
          <button
            type="button"
            onClick={() => setTab("kelola")}
            className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
              tab === "kelola"
                ? "bg-kelor-700 text-white"
                : "text-neutral-700 hover:bg-kelor-50"
            }`}
          >
            ⚙️ Atur Jadwal
          </button>
        </div>
      )}

      {/* TAB 1: JADWAL & REMINDER WHATSAPP */}
      {tab === "jadwal" && (
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <select
              value={filterDusun}
              onChange={(e) => setFilterDusun(e.target.value)}
              aria-label="Filter dusun"
              className="rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm font-semibold"
            >
              <option value="">Semua 20 Dusun Candirejo</option>
              {DUSUN.map((d) => (
                <option key={d} value={d}>
                  Dusun {d}
                </option>
              ))}
            </select>
            <p className="text-xs text-neutral-500">
              Klik <b>Kirim Reminder WhatsApp</b> untuk meneruskan pengingat ke grup WA Dusun.
            </p>
          </div>

          <div className="grid gap-3">
            {visibleSchedules.map((s, idx) => {
              const tglLabel = formatTanggalLengkap(s.tanggal);
              const waUrl = buildWaReminderUrl(s, tglLabel);
              const isTerdekat = idx === 0 && !filterDusun;

              return (
                <div
                  key={s.id}
                  className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ${
                    isTerdekat
                      ? "border-2 border-kelor-700 ring-kelor-200"
                      : "ring-neutral-100"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-kelor-100 px-2.5 py-0.5 text-[11px] font-bold text-kelor-900">
                          📍 Dusun {s.dusun}
                        </span>
                        {isTerdekat && (
                          <span className="rounded-full bg-jingga-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                            🔔 Jadwal Terdekat
                          </span>
                        )}
                      </div>
                      <h2 className="mt-1.5 text-base font-extrabold text-neutral-900">
                        {s.namaPosyandu}
                      </h2>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-kelor-900">
                        📅 {tglLabel}
                      </p>
                      <p className="text-xs text-neutral-500">⏰ {s.jam}</p>
                    </div>
                  </div>

                  <div className="mt-2.5 space-y-1 rounded-xl bg-neutral-50 p-3 text-xs text-neutral-700">
                    <p>
                      <b>Tempat:</b> {s.lokasi}
                    </p>
                    <p>
                      <b>Kegiatan:</b> {s.agenda}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-neutral-500">
                      ⚠️ Jangan lupa bawa Buku KIA / KMS
                    </span>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-kelor-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-kelor-900"
                    >
                      <span>📲</span> Kirim Reminder WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: ABSENSI DIGITAL KADER */}
      {tab === "absensi" && isStaff && (
        <div className="space-y-5">
          <div className="space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-kelor-100">
            <div>
              <h2 className="text-lg font-extrabold text-kelor-900">
                📋 Absensi Digital Posyandu Nyawiji
              </h2>
              <p className="text-xs text-neutral-500">
                Centang kehadiran balita dan jumlah kader bertugas pada hari pelaksanaan Posyandu.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Dusun Pelaksanaan
                </label>
                {lockedDusun ? (
                  <p className="rounded-xl bg-kelor-50 px-3 py-2.5 text-sm font-bold text-kelor-900">
                    Dusun {lockedDusun}
                  </p>
                ) : (
                  <select
                    value={absenDusun}
                    onChange={(e) => setAbsenDusun(e.target.value)}
                    className={inputCls}
                  >
                    {DUSUN.map((d) => (
                      <option key={d} value={d}>
                        Dusun {d}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Tanggal Posyandu
                </label>
                <input
                  type="date"
                  value={absenTanggal}
                  onChange={(e) => setAbsenTanggal(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Jumlah Kader Hadir Bertugas
                </label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={kaderHadir}
                  onChange={(e) => setKaderHadir(Number(e.target.value))}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Menu PMT yang Dibagikan Hari Ini
                </label>
                <input
                  type="text"
                  value={menuPmt}
                  onChange={(e) => setMenuPmt(e.target.value)}
                  placeholder="Misal: Bubur Kelor Telur & Pisang"
                  className={inputCls}
                />
              </div>
            </div>

            {/* Daftar Centang Balita */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-neutral-800">
                  Daftar Balita Dusun {absenDusun} ({anakDiDusunAbsen.length} anak)
                </p>
                {anakDiDusunAbsen.length > 0 && (
                  <button
                    type="button"
                    onClick={pilihSemua}
                    className="text-xs font-bold text-kelor-700 hover:underline"
                  >
                    Centang Hadir Semua
                  </button>
                )}
              </div>

              {anakDiDusunAbsen.length === 0 ? (
                <p className="rounded-xl bg-neutral-50 p-3 text-xs text-neutral-500">
                  Belum ada data balita terdaftar di Dusun {absenDusun}.
                </p>
              ) : (
                <div className="grid gap-2">
                  {anakDiDusunAbsen.map((c) => {
                    const hadir = Boolean(checkedIds[c.id]);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleHadir(c.id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                          hadir
                            ? "border-kelor-700 bg-kelor-50 text-kelor-900"
                            : "border-neutral-200 bg-white text-neutral-700"
                        }`}
                      >
                        <span>
                          <b className="font-bold">
                            {c.jk === "L" ? "👦" : "👧"} {c.nama}
                          </b>
                          {c.namaIbu && (
                            <span className="ml-1.5 text-xs text-neutral-500">
                              (Ibu {c.namaIbu})
                            </span>
                          )}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                            hadir
                              ? "bg-kelor-700 text-white"
                              : "bg-neutral-100 text-neutral-500"
                          }`}
                        >
                          {hadir ? "✓ Hadir" : "Belum Hadir"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {absenMsg && (
              <p
                className={`rounded-xl px-3.5 py-2.5 text-xs font-bold ${
                  absenMsg.ok
                    ? "bg-kelor-100 text-kelor-900"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {absenMsg.text}
              </p>
            )}

            <button
              type="button"
              onClick={submitAbsensi}
              disabled={pendingAbsen}
              className="w-full rounded-xl bg-kelor-700 py-3 text-sm font-extrabold text-white shadow hover:bg-kelor-900 disabled:opacity-50"
            >
              {pendingAbsen ? "Menyimpan..." : "Simpan Absensi Digital Posyandu"}
            </button>
          </div>

          {/* Riwayat Absensi Tersimpan */}
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-kelor-100">
            <h3 className="text-base font-extrabold text-kelor-900">
              Riwayat Absensi Posyandu Tersimpan ({riwayatAbsensi.length})
            </h3>
            {riwayatAbsensi.length === 0 ? (
              <p className="mt-2 text-xs text-neutral-500">
                Belum ada catatan absensi posyandu yang disimpan.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-neutral-100 text-xs">
                {riwayatAbsensi.map((r) => (
                  <li key={r.id} className="py-2.5">
                    <div className="flex items-center justify-between font-bold text-neutral-900">
                      <span>
                        Dusun {r.dusun} · {formatTanggalLengkap(r.tanggal)}
                      </span>
                      <span className="rounded-full bg-kelor-100 px-2.5 py-0.5 text-kelor-900">
                        {r.jumlahHadir}/{r.totalAnakDusun} Balita · {r.kaderHadir} Kader
                      </span>
                    </div>
                    <p className="mt-0.5 text-neutral-500">
                      PMT: {r.menuPmt} · Dicatat oleh {r.dicatatOleh}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ATUR JADWAL POSYANDU */}
      {tab === "kelola" && isStaff && (
        <form
          action={jadwalAction}
          className="space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-kelor-100"
        >
          <h2 className="text-lg font-extrabold text-kelor-900">
            ⚙️ Perbarui Jadwal Posyandu Dusun
          </h2>
          <p className="text-xs text-neutral-500">
            Jadwal yang disimpan di sini otomatis menggantikan jadwal rutin dusun terkait.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Dusun
              </label>
              {lockedDusun ? (
                <>
                  <input type="hidden" name="dusun" value={lockedDusun} />
                  <p className="rounded-xl bg-kelor-50 px-3 py-2.5 text-sm font-bold text-kelor-900">
                    Dusun {lockedDusun}
                  </p>
                </>
              ) : (
                <select name="dusun" className={inputCls} required>
                  {DUSUN.map((d) => (
                    <option key={d} value={d}>
                      Dusun {d}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Tanggal Pelaksanaan
              </label>
              <input
                type="date"
                name="tanggal"
                defaultValue={today}
                className={inputCls}
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Jam Pelaksanaan
              </label>
              <input
                type="text"
                name="jam"
                defaultValue="08.00 - 11.00 WIB"
                className={inputCls}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Lokasi / Tempat
              </label>
              <input
                type="text"
                name="lokasi"
                placeholder="Misal: Balai Padukuhan Pucangsari"
                className={inputCls}
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Agenda Kegiatan & Menu PMT
            </label>
            <input
              type="text"
              name="agenda"
              defaultValue="Penimbangan BB, Pengukuran TB, PMT Lokal Daun Kelor & Konseling"
              className={inputCls}
            />
          </div>

          {jadwalState.error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-800">
              {jadwalState.error}
            </p>
          )}
          {jadwalState.ok && (
            <p className="rounded-xl bg-kelor-100 px-3 py-2 text-xs font-bold text-kelor-900">
              {jadwalState.ok}
            </p>
          )}

          <button
            type="submit"
            disabled={pendingJadwal}
            className="w-full rounded-xl bg-kelor-700 py-3 text-sm font-extrabold text-white shadow hover:bg-kelor-900 disabled:opacity-50"
          >
            {pendingJadwal ? "Menyimpan..." : "Simpan Jadwal Posyandu"}
          </button>
        </form>
      )}
    </div>
  );
}
