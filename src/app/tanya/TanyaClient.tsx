"use client";

import { useActionState, useState } from "react";
import { DUSUN } from "@/lib/constants";
import { FAQ_LIST, type FaqItem } from "@/lib/faq-data";
import {
  balasPertanyaan,
  kirimPertanyaan,
  type TanyaActionState,
} from "./actions";

export interface ThreadKonsultasi {
  id: number;
  namaPenanya: string;
  dusun: string;
  usiaAnak: string;
  pesan: string;
  waktu: string;
  balasan?: {
    isi: string;
    dijawabOleh: string;
    waktu: string;
  };
}

const inputCls =
  "w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-kelor-700";

export function TanyaClient({
  threads,
  userNama,
  userDusun,
  isStaff,
}: {
  threads: ThreadKonsultasi[];
  userNama: string | null;
  userDusun: string | null;
  isStaff: boolean;
}) {
  const [tab, setTab] = useState<"faq" | "konsultasi">("faq");
  const [kategori, setKategori] = useState<string>("Semua");
  const [waNama, setWaNama] = useState(userNama ?? "");
  const [waDusun, setWaDusun] = useState(userDusun ?? DUSUN[0]);
  const [waUsia, setWaUsia] = useState("12 bulan");
  const [waKeluhan, setWaKeluhan] = useState("");

  const [tanyaState, tanyaAction, pendingTanya] = useActionState<
    TanyaActionState,
    FormData
  >(kirimPertanyaan, {});

  const kategoris = ["Semua", "GTM & Makan", "Stunting & KMS", "Olahan Lokal", "Ibu Hamil & ASI"];

  const filteredFaq = FAQ_LIST.filter(
    (f) => kategori === "Semua" || f.kategori === kategori
  );

  const waKonsultasiUrl = () => {
    const teks =
      `Halo Bidan / Kader Posyandu Desa Candirejo 🌿\n` +
      `Saya ingin berkonsultasi melalui *Si Ceting*:\n\n` +
      `👤 *Nama Ibu/Wali:* ${waNama || "Warga Candirejo"}\n` +
      `📍 *Dusun:* ${waDusun}\n` +
      `👶 *Usia Anak:* ${waUsia}\n` +
      `💬 *Pertanyaan/Keluhan:* ${waKeluhan || "Mohon saran gizi & MPASI untuk anak saya."}`;
    return `https://wa.me/?text=${encodeURIComponent(teks)}`;
  };

  return (
    <div className="space-y-5">
      {/* Tab Switcher */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-kelor-100">
        <button
          type="button"
          onClick={() => setTab("faq")}
          className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
            tab === "faq"
              ? "bg-kelor-700 text-white shadow-sm"
              : "text-neutral-700 hover:bg-kelor-50"
          }`}
        >
          💡 Tanya Jawab Gizi & GTM ({FAQ_LIST.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("konsultasi")}
          className={`rounded-xl py-2.5 text-sm font-extrabold transition ${
            tab === "konsultasi"
              ? "bg-kelor-700 text-white shadow-sm"
              : "text-neutral-700 hover:bg-kelor-50"
          }`}
        >
          💬 Tanya Kader / Bidan ({threads.length})
        </button>
      </div>

      {/* TAB 1: FAQ */}
      {tab === "faq" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {kategoris.map((kat) => (
              <button
                key={kat}
                type="button"
                onClick={() => setKategori(kat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                  kategori === kat
                    ? "bg-kelor-700 text-white"
                    : "bg-white text-neutral-700 ring-1 ring-neutral-200"
                }`}
              >
                {kat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredFaq.map((f) => (
              <FaqAccordion key={f.id} item={f} />
            ))}
          </div>

          <div className="rounded-2xl bg-kelor-50 p-4 text-center">
            <p className="text-sm font-extrabold text-kelor-900">
              Punya pertanyaan lain tentang tumbuh kembang si kecil?
            </p>
            <button
              type="button"
              onClick={() => setTab("konsultasi")}
              className="mt-2 rounded-xl bg-kelor-700 px-4 py-2 text-xs font-extrabold text-white"
            >
              Tulis Pertanyaan ke Kader / Bidan Desa →
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: TANYA KADER / BIDAN */}
      {tab === "konsultasi" && (
        <div className="space-y-5">
          {/* Form Kirim Pertanyaan ke Papan Konsultasi Aplikasi */}
          <form
            action={tanyaAction}
            className="space-y-3 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-kelor-100"
          >
            <h2 className="text-base font-extrabold text-kelor-900">
              ✍️ Kirim Pertanyaan ke Kader / Bidan Desa
            </h2>
            <p className="text-xs text-neutral-500">
              Pertanyaan Ibu akan dijawab langsung oleh Kader Posyandu atau Bidan Desa Candirejo.
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Nama Ibu / Wali
                </label>
                <input
                  type="text"
                  name="nama"
                  value={waNama}
                  onChange={(e) => setWaNama(e.target.value)}
                  placeholder="Misal: Ibu Rina"
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Dusun
                </label>
                <select
                  name="dusun"
                  value={waDusun}
                  onChange={(e) => setWaDusun(e.target.value)}
                  className={inputCls}
                >
                  {DUSUN.map((d) => (
                    <option key={d} value={d}>
                      Dusun {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Usia Anak / Kehamilan
                </label>
                <input
                  type="text"
                  name="usia_anak"
                  value={waUsia}
                  onChange={(e) => setWaUsia(e.target.value)}
                  placeholder="Misal: 10 bulan"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Pertanyaan atau Keluhan
              </label>
              <textarea
                name="pesan"
                rows={3}
                value={waKeluhan}
                onChange={(e) => setWaKeluhan(e.target.value)}
                placeholder="Contoh: Anak saya usia 10 bulan beratnya naik 100 gram saja bulan ini dan susah makan nasi tim, sebaiknya diberi menu apa ya Bu?"
                className={inputCls}
                required
              />
            </div>

            {tanyaState.error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-800">
                {tanyaState.error}
              </p>
            )}
            {tanyaState.ok && (
              <p className="rounded-xl bg-kelor-100 px-3 py-2 text-xs font-bold text-kelor-900">
                {tanyaState.ok}
              </p>
            )}

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={pendingTanya}
                className="flex-1 rounded-xl bg-kelor-700 py-3 text-sm font-extrabold text-white shadow hover:bg-kelor-900 disabled:opacity-50"
              >
                {pendingTanya ? "Mengirim..." : "Kirim ke Papan Konsultasi"}
              </button>
              <a
                href={waKonsultasiUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-jingga-500 px-4 py-3 text-xs font-extrabold text-white shadow hover:bg-jingga-700"
              >
                <span>📲</span> Chat via WhatsApp
              </a>
            </div>
          </form>

          {/* Daftar Diskusi & Balasan Kader/Bidan */}
          <div className="space-y-3">
            <h3 className="text-base font-extrabold text-neutral-900">
              Riwayat Tanya Jawab Warga & Kader ({threads.length})
            </h3>
            {threads.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-100"
              >
                <div className="flex items-center justify-between text-xs text-neutral-500">
                  <span className="font-bold text-kelor-900">
                    👤 {t.namaPenanya} · Dusun {t.dusun} (Anak: {t.usiaAnak})
                  </span>
                  <span>{t.waktu}</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-neutral-900">
                  &ldquo;{t.pesan}&rdquo;
                </p>

                {t.balasan ? (
                  <div className="mt-3 rounded-xl border-l-4 border-kelor-700 bg-kelor-50 p-3 text-xs">
                    <p className="font-extrabold text-kelor-900">
                      🩺 Dijawab oleh {t.balasan.dijawabOleh}:
                    </p>
                    <p className="mt-1 leading-relaxed text-neutral-800">
                      {t.balasan.isi}
                    </p>
                  </div>
                ) : isStaff ? (
                  <ReplyBox questionId={t.id} />
                ) : (
                  <p className="mt-2 text-xs italic text-neutral-400">
                    ⏳ Menunggu balasan Kader / Bidan Desa...
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FaqAccordion({ item }: { item: FaqItem }) {
  return (
    <details
      open
      className="group rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100"
    >
      <summary className="cursor-pointer list-none">
        <span className="inline-block rounded-full bg-kelor-100 px-2.5 py-0.5 text-[10px] font-bold text-kelor-900">
          {item.kategori}
        </span>
        <h3 className="mt-1 text-base font-extrabold text-neutral-900">
          ❓ {item.pertanyaan}
        </h3>
      </summary>
      <div className="mt-2.5 space-y-2 border-t border-neutral-100 pt-2.5 text-xs text-neutral-700">
        <p className="font-semibold text-kelor-900">{item.jawabanSingkat}</p>
        <ul className="list-disc space-y-1 pl-5">
          {item.langkahPraktis.map((lp, i) => (
            <li key={i} className="leading-relaxed">
              {lp}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

function ReplyBox({ questionId }: { questionId: number }) {
  const [state, action, pending] = useActionState<TanyaActionState, FormData>(
    balasPertanyaan,
    {}
  );

  return (
    <form action={action} className="mt-3 space-y-2 border-t border-neutral-100 pt-2.5">
      <input type="hidden" name="question_id" value={questionId} />
      <div className="flex gap-2">
        <input
          type="text"
          name="balasan"
          placeholder="Tulis jawaban sebagai Kader/Bidan..."
          className="w-full rounded-xl border border-neutral-300 px-3 py-1.5 text-xs"
          required
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-xl bg-kelor-700 px-3.5 py-1.5 text-xs font-extrabold text-white"
        >
          {pending ? "..." : "Balas"}
        </button>
      </div>
      {state.error && <p className="text-xs text-red-700">{state.error}</p>}
    </form>
  );
}
