import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Masuk - Si Ceting" };

export default async function MasukPage() {
  const user = await getCurrentUser();
  if (user) redirect(roleHome(user.role));

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div className="flex flex-col items-center gap-2 pt-2">
        <Image src="/logo.png" alt="" width={96} height={96} priority className="h-24 w-24 object-contain" />
        <Image
          src="/logo-tulisan.png"
          alt="Si Ceting - Candirejo Cegah Stunting"
          width={1000}
          height={366}
          priority
          className="h-auto w-52"
        />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold text-kelor-900">Masuk</h1>
        <p className="mt-1 text-sm text-kelor-900/70">
          Akun diberikan oleh admin desa (ID, password, dan PIN). Belum punya akun? Ajukan ke kader
          atau admin Desa Candirejo.
        </p>
      </div>
      <LoginForm />
      <p className="text-center text-xs text-neutral-500">
        Lupa password atau PIN? Lapor ke admin desa untuk direset.
      </p>
    </div>
  );
}
