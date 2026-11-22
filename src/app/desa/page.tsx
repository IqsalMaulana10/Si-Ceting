import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { loadChildrenWithLatest } from "@/lib/kader-data";
import { rekapPerDusun, prevalensi } from "@/lib/rekap";
import { RekapTable } from "@/components/RekapTable";
import Link from "next/link";

export const metadata = { title: "Dashboard Desa - Si Ceting" };

export default async function DashboardDesaPage() {
  await requireUser(["desa", "admin", "bidan"]);
  const db = await createClient();
  const { data: dusun } = await db.from("dusun").select("id,nama").order("nama");
  const rows = await loadChildrenWithLatest(db, null);
  const rekap = rekapPerDusun(rows, dusun ?? []);

  const totalAnak = rows.length;
  const diukur = rows.filter((r) => r.latest?.status).length;
  const normal = rows.filter((r) => r.latest?.status === "normal").length;
  const waspada = rows.filter((r) => r.latest?.status === "waspada").length;
  const stunting = rows.filter(
    (r) => r.latest?.status === "stunting" || r.latest?.status === "stunting_berat"
  ).length;

  const pctStunting = diukur ? ((stunting / diukur) * 100).toFixed(1) : "0.0";
  const pctDiukur = totalAnak ? ((diukur / totalAnak) * 100).toFixed(1) : "0.0";

  // 3 Dusun dengan prevalensi stunting tertinggi yang butuh intervensi segera
  const topStunting = rekap
    .filter((r) => r.diukur > 0 && r.stunting + r.stunting_berat > 0)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header Desa */}
      <div className="rounded-3xl bg-gradient-to-br from-kelor-900 to-kelor-700 p-6 text-white shadow-md">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
            Pantauan Pemerintah Desa
          </span>
          <span className="text-xs text-kelor-100">Desa Candirejo, Semanu</span>
        </div>
        <h1 className="mt-3 text-2xl font-black">Dashboard Pemantauan Stunting</h1>
        <p className="mt-1 text-sm text-kelor-100">
          Data riil perkembangan gizi & tumbuh kembang balita lintas 20 dusun Candirejo.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur">
            <p className="text-xs text-kelor-200">Total Balita</p>
            <p className="text-2xl font-black">{totalAnak}</p>
            <p className="text-[11px] text-kelor-200">{pctDiukur}% terpantau</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur">
            <p className="text-xs text-kelor-200">Prevalensi Stunting</p>
            <p className="text-2xl font-black text-amber-300">{pctStunting}%</p>
            <p className="text-[11px] text-kelor-200">{stunting} anak terdampak</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur">
            <p className="text-xs text-kelor-200">Gizi Normal</p>
            <p className="text-2xl font-black text-emerald-300">{normal}</p>
            <p className="text-[11px] text-kelor-200">Kondisi optimal</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur">
            <p className="text-xs text-kelor-200">Risiko / Waspada</p>
            <p className="text-2xl font-black text-yellow-300">{waspada}</p>
            <p className="text-[11px] text-kelor-200">Perlu intervensi dini</p>
          </div>
        </div>
      </div>

      {/* Dusun Prioritas Intervensi */}
      {topStunting.length > 0 && (
        <section className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-amber-950">
            <span>⚠️</span> Dusun Prioritas Penanganan Intervensi Gizi
          </h2>
          <p className="mt-1 text-xs text-amber-900">
            Dusun dengan angka persentase stunting tertinggi bulan ini berdasarkan data Posyandu:
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {topStunting.map((d) => (
              <div
                key={d.dusunId}
                className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm ring-1 ring-amber-200"
              >
                <div>
                  <p className="font-bold text-neutral-900">Dusun {d.dusun}</p>
                  <p className="text-xs text-neutral-500">
                    {d.stunting + d.stunting_berat} dari {d.diukur} balita
                  </p>
                </div>
                <span className="rounded-lg bg-red-100 px-2 py-1 text-sm font-extrabold text-red-700">
                  {prevalensi(d).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Rekap Tabel Semua Dusun */}
      <section className="space-y-3">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-extrabold text-neutral-900">
              Rekap Data 20 Dusun Candirejo
            </h2>
            <p className="text-xs text-neutral-500">
              Diurutkan berdasarkan prevalensi stunting tertinggi
            </p>
          </div>
          <a
            href="/laporan/export"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-kelor-700 px-4 py-2 text-sm font-bold text-white shadow hover:bg-kelor-800"
          >
            <span>📊</span> Unduh Laporan Excel Desa
          </a>
        </div>

        <RekapTable rows={rekap} />
      </section>

      {/* Navigasi cepat Perangkat Desa */}
      <section className="grid grid-cols-2 gap-3">
        <Link
          href="/kader/anak"
          className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-neutral-200 hover:ring-kelor-500"
        >
          <span className="text-2xl">📋</span>
          <p className="mt-1 font-bold text-neutral-900">Rincian Data Anak</p>
          <p className="text-xs text-neutral-500">Lihat nama & riwayat per balita</p>
        </Link>
        <Link
          href="/admin"
          className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-neutral-200 hover:ring-kelor-500"
        >
          <span className="text-2xl">👥</span>
          <p className="mt-1 font-bold text-neutral-900">Kelola Akun</p>
          <p className="text-xs text-neutral-500">Manajemen akses kader & warga</p>
        </Link>
      </section>
    </div>
  );
}
