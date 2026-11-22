"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Beranda", icon: "🏠" },
  { href: "/cek", label: "Cek Anak", icon: "📏" },
  { href: "/resep", label: "Resep", icon: "🍲" },
  { href: "/posyandu", label: "Posyandu", icon: "📅" },
  { href: "/akun", label: "Akun", icon: "👤" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-kelor-100 bg-white pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid max-w-3xl grid-cols-5">
        {ITEMS.map((it) => {
          const active = it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
                  active ? "text-kelor-700" : "text-neutral-500"
                }`}
              >
                <span
                  aria-hidden
                  className={`grid h-8 w-12 place-items-center rounded-full text-lg ${
                    active ? "bg-kelor-100" : ""
                  }`}
                >
                  {it.icon}
                </span>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

