import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-kelor-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <span
            aria-hidden
            className="grid h-9 w-9 place-items-center rounded-xl bg-kelor-700 text-lg text-white"
          >
            🌱
          </span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold text-kelor-900">{APP_NAME}</span>
            <span className="block text-[11px] text-neutral-500">{APP_TAGLINE}</span>
          </span>
        </Link>
        <Link
          href="/masuk"
          className="rounded-full bg-kelor-100 px-4 py-2 text-sm font-bold text-kelor-900 hover:bg-kelor-200"
        >
          Masuk
        </Link>
      </div>
    </header>
  );
}

