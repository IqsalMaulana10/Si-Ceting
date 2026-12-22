import Image from "next/image";
import Link from "next/link";
import { VILLAGE } from "@/lib/constants";
import { RECIPES } from "@/lib/mpasi-data";
import { getDefaultSchedules } from "@/lib/posyandu-data";
import { todayWib } from "@/lib/pengukuran";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/auth-shared";
import { Icon, type IconName } from "@/components/Icon";

type Fitur = { href: string; icon: IconName; title: string; desc: string; tone: string };

const FITUR: Fitur[] = [
  { href: "/cek", icon: "chart", title: "Cek Tumbuh Kembang", desc: "Kalkulator & grafik standar WHO", tone: "bg-lime text-kelor-900" },
  { href: "/resep", icon: "bowl", title: "Menu MPASI & Gizi Murah", desc: "Resep kelor, telur, lele, tempe", tone: "bg-kelor-100 text-kelor-900" },
  { href: "/posyandu", icon: "calendar", title: "Jadwal Posyandu", desc: "Reminder WA & absensi kader", tone: "bg-kelor-900 text-lime" },
  { href: "/tanya", icon: "chat", title: "Tanya Kader", desc: "Solusi anak GTM & konsultasi", tone: "bg-kelor-100 text-kelor-900" },
  { href: "/kebun", icon: "leaf", title: "Kebun Gizi Keluarga", desc: "Tanam di ember & checklist panen", tone: "bg-lime-soft text-kelor-900" },
  { href: "/budget", icon: "coin", title: "Budget 10rb", desc: "Rekomendasi masak hemat harian", tone: "bg-kelor-700 text-white" },
];

export default async function Beranda() {
  const today = todayWib();
  const nextPosyandu = getDefaultSchedules(today)[0];
  const user = await getCurrentUser();

  // Ambil statistik agregat desa secara aman
  let totalAnak = 0;
  let totalNormal = 0;
  let totalPerhatian = 0;

  try {
    const db = createAdminClient();
    const [{ data: children }, { data: measurements }] = await Promise.all([
      db.from("children").select("id").eq("aktif", true),
      db
        .from("measurements")
        .select("child_id,status,tanggal_ukur")
        .order("tanggal_ukur", { ascending: false }),
    ]);

    totalAnak = children?.length ?? 0;
    const latestByChild = new Map<string, string>();
    for (const m of measurements ?? []) {
      const cid = m.child_id as string;
      if (!latestByChild.has(cid) && m.status) {
        latestByChild.set(cid, m.status as string);
      }
    }
    for (const st of latestByChild.values()) {
      if (st === "normal") totalNormal++;
      else totalPerhatian++;
    }
  } catch {
    // Fallback jika koneksi terkendala
  }

  const unggulan = RECIPES.slice(0, 2);

  return (
    <div className="space-y-8 lg:space-y-10">
      {/* Pintasan jika sudah login */}
      {user && (
        <div className="glass flex items-center justify-between gap-3 !rounded-full py-2 pl-5 pr-2 text-xs">
          <div className="min-w-0 truncate">
            <span className="font-bold text-kelor-900">Masuk sebagai {user.nama}</span>{" "}
            <span className="text-kelor-900/60">({ROLE_LABEL[user.role]})</span>
          </div>
          <Link href={roleHome(user.role)} className="btn-dark shrink-0 px-4 py-2 text-xs">
            {user.role === "admin" ? "Tambah User" : "Buka Dashboard"}
            <Icon name="arrow" className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Hero */}
      <section className="glass relative overflow-hidden !rounded-[2.25rem] px-6 pb-7 pt-8 sm:px-10 sm:pt-12 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center lg:gap-12 lg:px-14 lg:py-14">
        <div aria-hidden className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-kelor-700/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-lime/50 blur-3xl" />
        <div className="relative">
        <p className="relative inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-bold text-kelor-900 ring-1 ring-white">
          <span className="h-2 w-2 rounded-full bg-lime ring-2 ring-kelor-700/30" />
          Desa Candirejo Sehat · KKN
        </p>
        <h1 className="relative mt-4 text-[2.6rem] font-extrabold leading-[0.98] text-kelor-900 sm:text-6xl lg:text-7xl">
          Cegah stunting,
          <br />
          <span className="relative inline-block">
            <span aria-hidden className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded-full bg-lime sm:h-4" />
            <span className="relative">generasi sehat</span>
          </span>{" "}
          Candirejo.
        </h1>
        <p className="relative mt-4 max-w-xl text-[15px] leading-relaxed text-kelor-900/70">
          Pantau tumbuh kembang buah hati dengan grafik standar WHO, temukan resep MPASI pangan
          lokal yang murah, dan ikuti jadwal Posyandu di dusunmu.
        </p>
        <div className="relative mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/cek" className="btn-lime px-6 py-4 text-base">
            Cek tumbuh kembang anak
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
          <Link href="/budget" className="btn-dark px-6 py-4 text-sm">
            Budget 10rb, masak apa?
          </Link>
        </div>
        </div>

        {/* Ringkasan desa */}
        <div className="relative mt-8 grid grid-cols-3 gap-2.5 lg:mt-0 lg:grid-cols-1 lg:gap-4">
          <div className="rounded-3xl bg-white/80 p-3.5 ring-1 ring-white">
            <p className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-kelor-900">{totalAnak}</p>
            <p className="text-[11px] font-semibold text-kelor-900/60">Anak terpantau</p>
          </div>
          <div className="rounded-3xl bg-kelor-900 p-3.5">
            <p className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-lime">{totalNormal}</p>
            <p className="flex items-center gap-1 text-[11px] font-semibold text-kelor-100">
              <Icon name="check" className="h-3 w-3" /> Normal
            </p>
          </div>
          <div className="rounded-3xl bg-jingga-100 p-3.5 ring-1 ring-white">
            <p className="font-[family-name:var(--font-display)] text-3xl font-extrabold text-jingga-700">{totalPerhatian}</p>
            <p className="flex items-center gap-1 text-[11px] font-semibold text-jingga-700">
              <Icon name="alert" className="h-3 w-3" /> Perhatian
            </p>
          </div>
        </div>
      </section>

      {/* Layanan */}
      <section>
        <div className="mb-3 flex items-end justify-between px-1">
          <h2 className="text-2xl font-extrabold text-kelor-900">Layanan utama</h2>
          <span className="text-xs font-bold text-kelor-700">6 fitur</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {FITUR.map((f) => (
            <Link key={f.href} href={f.href} className="glass group flex min-h-40 flex-col justify-between p-4 lg:min-h-48 lg:p-5">
              <span className={`grid h-11 w-11 place-items-center rounded-2xl ${f.tone}`}>
                <Icon name={f.icon} className="h-5 w-5" />
              </span>
              <div>
                <span className="block text-[15px] font-extrabold leading-snug text-kelor-900">{f.title}</span>
                <span className="mt-1 block text-xs leading-snug text-kelor-900/60">{f.desc}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="space-y-8 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-6 lg:space-y-0">
      {/* Posyandu berikutnya */}
      {nextPosyandu && (
        <section className="glass-dark p-6 lg:p-8">
          <div className="relative flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-extrabold text-lime ring-1 ring-white/15">
              <Icon name="bell" className="h-3.5 w-3.5" /> Posyandu berikutnya
            </span>
            <Link href="/posyandu" className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold hover:bg-white/20">
              20 dusun <Icon name="arrow" className="h-3.5 w-3.5" />
            </Link>
          </div>
          <p className="relative mt-5 font-[family-name:var(--font-display)] text-3xl font-extrabold leading-tight">
            {nextPosyandu.namaPosyandu}
          </p>
          <div className="relative mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-kelor-100">
            <span className="inline-flex items-center gap-1.5"><Icon name="calendar" className="h-4 w-4 text-lime" /> {nextPosyandu.tanggal} · {nextPosyandu.jam}</span>
            <span className="inline-flex items-center gap-1.5"><Icon name="pin" className="h-4 w-4 text-lime" /> {nextPosyandu.lokasi}</span>
          </div>
        </section>
      )}

      {/* Rekomendasi gizi */}
      <section>
        <div className="mb-3 flex items-end justify-between px-1">
          <h2 className="text-2xl font-extrabold text-kelor-900">Gizi lokal murah</h2>
          <Link href="/resep" className="text-xs font-bold text-kelor-700 hover:underline">
            Lihat semua ({RECIPES.length}) →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {unggulan.map((r) => (
            <Link key={r.slug} href={`/resep/${r.slug}`} className="glass flex items-center gap-4 p-4">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-3xl bg-kelor-100">
                <Image src={r.foto} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-extrabold text-kelor-900">{r.judul}</h3>
                <p className="line-clamp-1 text-xs text-kelor-900/60">{r.subjudul}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-kelor-100 px-2.5 py-0.5 text-[10px] font-bold text-kelor-900">
                    {r.usiaIdealLabel}
                  </span>
                  <span className="rounded-full bg-lime-soft px-2.5 py-0.5 text-[10px] font-bold text-kelor-900">
                    Rp {r.estimasiBiaya.toLocaleString("id-ID")} / {r.porsi} porsi
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      </div>

      <footer className="pb-2 text-center text-xs text-kelor-900/60">
        <p className="font-bold text-kelor-900">KKN - {VILLAGE}</p>
        <p>Bersama wujudkan generasi Candirejo bebas stunting</p>
        <Link href="/masuk" className="mt-1 inline-block font-bold text-kelor-700 hover:underline">
          Mode Kader / Desa →
        </Link>
      </footer>
    </div>
  );
}
