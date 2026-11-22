import Link from "next/link";
import { VILLAGE } from "@/lib/constants";
import { RECIPES } from "@/lib/mpasi-data";
import { getDefaultSchedules } from "@/lib/posyandu-data";
import { todayWib } from "@/lib/pengukuran";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { ROLE_LABEL } from "@/lib/auth-shared";

const FITUR = [
  {
    href: "/cek",
    icon: "📈",
    title: "Cek Tumbuh Kembang",
    desc: "Kalkulator & grafik standar WHO",
    bg: "bg-kelor-100",
  },
  {
    href: "/resep",
    icon: "🍲",
    title: "Menu MPASI & Gizi Murah",
    desc: "Resep kelor, telur, lele, tempe",
    bg: "bg-jingga-100",
  },
  {
    href: "/posyandu",
    icon: "📅",
    title: "Jadwal Posyandu",
    desc: "Reminder WA & absensi kader",
    bg: "bg-jingga-100",
  },
  {
    href: "/tanya",
    icon: "💬",
    title: "Tanya Kader",
    desc: "Solusi anak GTM & konsultasi",
    bg: "bg-kelor-100",
  },
  {
    href: "/kebun",
    icon: "🌿",
    title: "Kebun Gizi Keluarga",
    desc: "Tanam di ember & checklist panen",
    bg: "bg-kelor-100",
  },
  {
    href: "/budget",
    icon: "🧮",
    title: "Kalkulator Budget 10rb",
    desc: "Rekomendasi masak hemat harian",
    bg: "bg-jingga-100",
  },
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
    <div className="space-y-6">
      {/* Banner pintasan jika user sudah login */}
      {user && (
        <div className="flex items-center justify-between rounded-2xl border border-kelor-200 bg-kelor-50 px-4 py-3 text-xs">
          <div>
            <span className="font-bold text-kelor-900">
              Masuk sebagai {user.nama}
            </span>{" "}
            <span className="text-neutral-600">({ROLE_LABEL[user.role]})</span>
          </div>
          <Link
            href={roleHome(user.role)}
            className="rounded-xl bg-kelor-700 px-3 py-1.5 font-extrabold text-white"
          >
            Buka Dashboard →
          </Link>
        </div>
      )}

      {/* Hero Section */}
      <section className="rounded-3xl bg-gradient-to-br from-kelor-100 via-kelor-50 to-white p-5 ring-1 ring-kelor-200">
        <p className="mb-2 inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-kelor-700 shadow-2xs">
          🌿 Desa Candirejo Sehat · KKN
        </p>
        <h1 className="text-2xl font-extrabold leading-tight text-neutral-900 sm:text-3xl">
          Cegah Stunting, Wujudkan Generasi Sehat Candirejo
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Pantau tumbuh kembang buah hati dengan standar grafik WHO, temukan resep MPASI pangan
          lokal murah meriah, dan ikuti jadwal Posyandu Nyawiji.
        </p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/cek"
            className="flex-1 rounded-2xl bg-kelor-700 px-4 py-3.5 text-center text-base font-extrabold text-white shadow hover:bg-kelor-900"
          >
            📏 Cek Tumbuh Kembang Anak
          </Link>
          <Link
            href="/budget"
            className="rounded-2xl bg-white px-4 py-3.5 text-center text-sm font-extrabold text-kelor-900 ring-1 ring-kelor-200 hover:bg-kelor-50"
          >
            🧮 Budget 10rb Masak Apa?
          </Link>
        </div>
      </section>

      {/* Grid 6 Fitur Utama */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-neutral-900">Layanan Utama</h2>
          <span className="text-xs font-bold text-kelor-700">6 Fitur Lengkap</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {FITUR.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className="flex flex-col justify-between rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-100 transition hover:ring-kelor-500"
            >
              <span
                aria-hidden
                className={`mb-3 grid h-11 w-11 place-items-center rounded-xl text-2xl ${f.bg}`}
              >
                {f.icon}
              </span>
              <div>
                <span className="block text-sm font-extrabold leading-snug text-neutral-900">
                  {f.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-neutral-500">
                  {f.desc}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Kartu Jadwal Posyandu Berikutnya */}
      {nextPosyandu && (
        <section className="rounded-2xl bg-kelor-900 p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-kelor-700 px-3 py-1 text-[11px] font-extrabold text-kelor-100">
              🔔 Posyandu Berikutnya
            </span>
            <Link
              href="/posyandu"
              className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white hover:bg-white/25"
            >
              Lihat 20 Dusun →
            </Link>
          </div>
          <p className="mt-2.5 text-lg font-extrabold">
            {nextPosyandu.namaPosyandu}
          </p>
          <p className="mt-0.5 text-sm text-kelor-100">
            📅 {nextPosyandu.tanggal} · ⏰ {nextPosyandu.jam}
          </p>
          <p className="text-xs text-kelor-200">📍 {nextPosyandu.lokasi}</p>
        </section>
      )}

      {/* Pantauan Desa Bulan Ini */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-neutral-900">
            Pantauan Desa Candirejo
          </h2>
          <Link href="/masuk" className="text-xs font-bold text-kelor-700 hover:underline">
            Mode Kader / Desa →
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white p-3.5 text-center shadow-sm ring-1 ring-neutral-100">
            <p className="text-2xl font-black text-kelor-900">{totalAnak}</p>
            <p className="text-xs font-semibold text-neutral-500">Anak Terpantau</p>
          </div>
          <div className="rounded-2xl bg-white p-3.5 text-center shadow-sm ring-1 ring-neutral-100">
            <p className="text-2xl font-black text-kelor-700">{totalNormal}</p>
            <span className="mt-0.5 inline-block rounded-full bg-kelor-100 px-2 py-0.5 text-[10px] font-bold text-kelor-900">
              ✓ Normal
            </span>
          </div>
          <div className="rounded-2xl bg-white p-3.5 text-center shadow-sm ring-1 ring-neutral-100">
            <p className="text-2xl font-black text-jingga-700">{totalPerhatian}</p>
            <span className="mt-0.5 inline-block rounded-full bg-jingga-100 px-2 py-0.5 text-[10px] font-bold text-jingga-700">
              ⚠️ Perhatian
            </span>
          </div>
        </div>
      </section>

      {/* Rekomendasi Gizi Lokal */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-neutral-900">
            Rekomendasi Gizi Lokal Murah
          </h2>
          <Link href="/resep" className="text-xs font-bold text-kelor-700 hover:underline">
            Lihat Semua ({RECIPES.length}) →
          </Link>
        </div>
        <div className="grid gap-3">
          {unggulan.map((r) => (
            <Link
              key={r.slug}
              href={`/resep/${r.slug}`}
              className="flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-100 hover:ring-kelor-500"
            >
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-kelor-100 text-3xl">
                {r.ikon}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-extrabold text-neutral-900">{r.judul}</h3>
                <p className="line-clamp-1 text-xs text-neutral-600">{r.subjudul}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-kelor-100 px-2 py-0.5 text-[10px] font-bold text-kelor-900">
                    👶 {r.usiaIdealLabel}
                  </span>
                  <span className="rounded-full bg-jingga-100 px-2 py-0.5 text-[10px] font-bold text-jingga-700">
                    💰 Rp {r.estimasiBiaya.toLocaleString("id-ID")} / {r.porsi} porsi
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="pb-2 text-center text-xs text-neutral-500">
        <p className="font-bold text-kelor-900">KKN - {VILLAGE}</p>
        <p>Bersama Wujudkan Generasi Candirejo Bebas Stunting</p>
      </footer>
    </div>
  );
}
