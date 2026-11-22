import Link from "next/link";
import { ROLE_LABEL, requireUser, roleHome } from "@/lib/auth";
import { logout } from "@/app/masuk/actions";

export const metadata = { title: "Akun - Si Ceting" };

export default async function AkunPage() {
  const user = await requireUser();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-kelor-900">Akun Saya</h1>
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-kelor-100">
        <p className="text-lg font-extrabold">{user.nama}</p>
        <p className="text-sm text-neutral-600">
          {ROLE_LABEL[user.role]} · ID <span className="font-mono font-bold">{user.kode}</span>
        </p>
        <Link
          href={roleHome(user.role)}
          className="mt-4 block rounded-xl bg-kelor-100 px-4 py-3 text-center font-bold text-kelor-900"
        >
          Buka halaman saya
        </Link>
        <form action={logout} className="mt-3">
          <button className="w-full rounded-xl border border-neutral-300 px-4 py-3 font-bold text-neutral-700">
            Keluar
          </button>
        </form>
      </div>
      <p className="text-xs text-neutral-500">
        Ganti password atau PIN? Lapor ke admin desa untuk direset.
      </p>
    </div>
  );
}
