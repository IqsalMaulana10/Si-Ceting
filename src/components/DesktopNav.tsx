"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";
import { navItemsFor } from "@/components/nav-items";

/** Menu utama horizontal di header, hanya tampil di layar lebar (lg+). */
export function DesktopNav({ role }: { role?: string | null }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className="hidden items-center gap-1 lg:flex">
      {navItemsFor(role).map((it) => {
        const active = it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
              active
                ? "bg-kelor-900 text-lime shadow-md"
                : "text-kelor-900/65 hover:bg-white/80 hover:text-kelor-900"
            }`}
          >
            <Icon name={it.icon} className="h-4 w-4" />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
