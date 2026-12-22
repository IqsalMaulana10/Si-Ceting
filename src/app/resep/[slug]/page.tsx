import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { AGE_GROUP_INFO, RECIPES, type AgeGroup } from "@/lib/mpasi-data";

export async function generateStaticParams() {
  return RECIPES.map((r) => ({ slug: r.slug }));
}

export default async function ResepDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const r = RECIPES.find((x) => x.slug === slug);
  if (!r) notFound();

  return (
    <div className="space-y-5">
      <Link
        href="/resep"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-kelor-700 hover:underline"
      >
        ← Kembali ke Daftar Resep
      </Link>

      {/* Header Resep */}
      <div className="glass overflow-hidden lg:grid lg:grid-cols-2">
        <div className="relative aspect-[16/9] w-full bg-kelor-100 lg:aspect-auto lg:min-h-[24rem]">
          <Image
            src={r.foto}
            alt={r.judul}
            fill
            priority
            sizes="(min-width: 1024px) 576px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="p-5 lg:p-8">
        <div className="flex items-start gap-4">
          <div>
            <div className="flex flex-wrap gap-1.5">
              {r.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-kelor-100 px-2.5 py-0.5 text-[11px] font-bold text-kelor-900"
                >
                  {t}
                </span>
              ))}
            </div>
            <h1 className="mt-1.5 text-xl font-extrabold text-neutral-900 lg:text-3xl">
              {r.judul}
            </h1>
            <p className="mt-1 text-sm text-neutral-600">{r.subjudul}</p>
          </div>
        </div>

        {/* Statistik Gizi & Biaya */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-kelor-50 p-3 text-center">
            <p className="text-[11px] text-neutral-500">Estimasi Warung</p>
            <p className="text-base font-extrabold text-kelor-900">
              Rp {r.estimasiBiaya.toLocaleString("id-ID")}
            </p>
            <p className="text-[10px] text-kelor-700">Untuk {r.porsi} porsi makan</p>
          </div>
          <div className="rounded-xl bg-jingga-50 p-3 text-center">
            <p className="text-[11px] text-neutral-500">Jika Punya Kebun</p>
            <p className="text-base font-extrabold text-jingga-700">
              Rp {r.biayaDenganKebun.toLocaleString("id-ID")}
            </p>
            <p className="text-[10px] text-jingga-700">Hemat sayur & beras</p>
          </div>
          <div className="rounded-xl bg-neutral-50 p-3 text-center">
            <p className="text-[11px] text-neutral-500">Energi & Protein</p>
            <p className="text-base font-extrabold text-neutral-900">
              {r.kaloriKkal} kkal
            </p>
            <p className="text-[10px] text-neutral-600">Protein {r.proteinGram} gr</p>
          </div>
          <div className="rounded-xl bg-neutral-50 p-3 text-center">
            <p className="text-[11px] text-neutral-500">Zat Besi & Waktu</p>
            <p className="text-base font-extrabold text-neutral-900">
              {r.zatBesiMg} mg
            </p>
            <p className="text-[10px] text-neutral-600">Masak {r.waktuMasakMenit} menit</p>
          </div>
        </div>
        </div>
      </div>

      <div className="space-y-5 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
      <div className="space-y-5">
      {/* Takaran & Tekstur per Kelompok Umur */}
      <section className="glass p-5">
        <h2 className="text-base font-extrabold text-kelor-900">
          📏 Panduan Takaran & Tekstur Sesuai Umur Anak
        </h2>
        <div className="mt-3 space-y-2.5">
          {(["6-8", "9-11", "12-23"] as AgeGroup[]).map((ag) => (
            <div
              key={ag}
              className="rounded-xl border border-kelor-100 bg-kelor-50/60 p-3"
            >
              <p className="text-xs font-extrabold text-kelor-900">
                👶 Usia {AGE_GROUP_INFO[ag].label}
              </p>
              <p className="mt-1 text-xs text-neutral-700">{r.takaranPerUmur[ag]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bahan-bahan */}
      <section className="glass p-5">
        <h2 className="text-base font-extrabold text-kelor-900">
          🧺 Bahan-Bahan ({r.porsi} Porsi)
        </h2>
        <ul className="mt-3 divide-y divide-neutral-100 text-sm">
          {r.bahan.map((b) => (
            <li key={b.nama} className="flex items-center justify-between py-2.5">
              <div>
                <p className="font-semibold text-neutral-900">{b.nama}</p>
                <p className="text-xs text-neutral-500">{b.takaran}</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-xs font-bold text-neutral-700">
                  {b.harga === 0 ? "Gratis" : `Rp ${b.harga.toLocaleString("id-ID")}`}
                </span>
                {b.dariKebun && (
                  <span className="block text-[10px] font-semibold text-kelor-700">
                    🌱 Bisa dari pekarangan
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      </div>
      <div className="space-y-5">
      {/* Cara Memasak */}
      <section className="glass p-5">
        <h2 className="text-base font-extrabold text-kelor-900">
          👩‍🍳 Cara Memasak yang Benar (Menjaga Gizi)
        </h2>
        <ol className="mt-3 space-y-2.5 text-sm text-neutral-700">
          {r.langkah.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-kelor-700 text-xs font-bold text-white">
                {i + 1}
              </span>
              <span className="leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Tips Gizi Lokal */}
      <div className="rounded-2xl border-2 border-jingga-500 bg-jingga-50 p-4 text-sm text-jingga-700">
        <p className="font-extrabold">💡 Mengapa Menu Ini Ampuh Cegah Stunting?</p>
        <p className="mt-1 text-xs leading-relaxed text-neutral-800">{r.tipsGizi}</p>
      </div>
      </div>
      </div>
    </div>
  );
}
