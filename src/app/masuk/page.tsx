import { redirect } from "next/navigation";
import { getCurrentUser, roleHome } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Masuk - Si Ceting" };

export default async function MasukPage() {
  const user = await getCurrentUser();
  if (user) redirect(roleHome(user.role));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-kelor-900">Masuk</h1>
        <p className="text-sm text-neutral-600">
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
