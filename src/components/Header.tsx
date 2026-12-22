import Image from "next/image";
import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { getCurrentUser } from "@/lib/auth";
import { Icon } from "@/components/Icon";
import { DesktopNav } from "@/components/DesktopNav";

export async function Header() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-20 px-3 pt-3">
      <div className="glass mx-auto flex h-14 lg:h-16 w-full max-w-6xl items-center justify-between !rounded-full pl-2.5 pr-2">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo.png"
            alt=""
            width={36}
            height={36}
            priority
            className="h-9 w-9 object-contain"
          />
          <span className="leading-tight">
            <span className="block font-[family-name:var(--font-display)] text-[17px] font-extrabold tracking-tight text-kelor-900">
              {APP_NAME}
            </span>
            <span className="hidden text-[11px] text-kelor-900/60 sm:block">{APP_TAGLINE}</span>
          </span>
        </Link>
        <DesktopNav role={user?.role ?? null} />
        {user ? (
          <Link
            href="/akun"
            className="btn-dark gap-2 py-2 pl-2.5 pr-4 text-xs"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-lime text-kelor-900">
              <Icon name="user" className="h-3.5 w-3.5" />
            </span>
            <span className="max-w-[110px] truncate">{user.nama}</span>
          </Link>
        ) : (
          <Link href="/masuk" className="btn-dark px-5 py-2.5 text-sm">
            Masuk
          </Link>
        )}
      </div>
    </header>
  );
}
