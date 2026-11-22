import Link from "next/link";
import { VILLAGE } from "@/lib/constants";

const FITUR = [
  { href: "/cek", icon: "📈", title: "Cek Tumbuh Kembang", bg: "bg-kelor-100" },
  { href: "/resep", icon: "🍲", title: "Menu MPASI & Gizi Murah", bg: "bg-jingga-100" },
  { href: "/posyandu", icon: "📅", title: "Jadwal Posyandu", bg: "bg-jingga-100" },
  { href: "/tanya", icon: "💬", title: "Tanya Kader", bg: "bg-kelor-100" },
  { href: "/kebun", icon: "🌿", title: "Kebun Gizi Keluarga", bg: "bg-kelor-100" },
  { href: "/budget", icon: "🧮", title: "Kalkulator Budget 10rb", bg: "bg-jingga-100" },
];

export default function Beranda() {
  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-kelor-100 to-white p-5 ring-1 ring-kelor-100">
        <p className="mb-2 inline-block rounded-full bg-white px-3 py-1 text-xs font-bold text-kelor-700">
          🌿 Desa Candirejo Sehat
        </p>
        <h1 className="text-3xl font-extrabold leading-tight text-neutral-900">
          Cegah Stunting, Wujudkan Generasi Sehat Candirejo
        </h1>
        <p className="mt-2 text-neutral-600">
          Pantau tumbuh kembang buah hati dengan mudah, temukan resep gizi lokal murah, dan ikuti
          jadwal Posyandu desa.
        </p>
        <Link
          href="/cek"
          className="mt-4 block rounded-2xl bg-kelor-700 px-4 py-4 text-center text-lg font-extrabold text-white shadow hover:bg-kelor-900"
        >
          Cek Tumbuh Kembang Anak
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Layanan Utama</h2>
        <div className="grid grid-cols-2 gap-3">
          {FITUR.map((f) => (
            <Link
              key={f.href}
              href={f.href}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-100 hover:ring-kelor-200"
            >
              <span
                aria-hidden
                className={`mb-3 grid h-12 w-12 place-items-center rounded-xl text-2xl ${f.bg}`}
              >
                {f.icon}
              </span>
              <span className="font-bold leading-snug">{f.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-kelor-900 p-5 text-white">
        <p className="text-xs font-bold uppercase tracking-wide text-kelor-200">
          Posyandu berikutnya (contoh data)
        </p>
        <p className="mt-1 text-xl font-extrabold">Jadwal akan diisi oleh admin desa</p>
        <p className="text-sm text-kelor-100">Posyandu Nyawiji Candirejo</p>
      </section>

      <footer className="pb-2 text-center text-xs text-neutral-500">
        KKN - {VILLAGE}
      </footer>
    </div>
  );
}
