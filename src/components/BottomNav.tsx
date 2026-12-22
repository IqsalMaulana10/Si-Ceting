"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";
import { navItemsFor } from "@/components/nav-items";

export function BottomNav({ role }: { role?: string | null }) {
  const pathname = usePathname();
  const items = navItemsFor(role);
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-30 px-3 lg:hidden pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <ul className="glass mx-auto grid max-w-md grid-cols-5 gap-1 !rounded-[2rem] p-1.5 shadow-xl">
        {items.map((it) => {
          const active = it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-[1.5rem] py-2 text-[10.5px] font-bold transition ${
                  active
                    ? "bg-kelor-900 text-lime shadow-md"
                    : "text-kelor-900/60 hover:bg-white/70 hover:text-kelor-900"
                }`}
              >
                <Icon name={it.icon} className="h-5 w-5" />
                <span className="max-w-full truncate px-0.5">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
