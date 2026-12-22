import Link from "next/link";
import { CekForm } from "@/components/CekForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Cek Tumbuh Kembang - Si Ceting" };

export default async function CekPage() {
  const user = await getCurrentUser();
  const petugas = user && (user.role === "kader" || user.role === "bidan" || user.role === "admin");

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-kelor-900">Cek Tumbuh Kembang</h1>
        <p className="text-sm text-neutral-600">
          Untuk anak usia 0 sampai 60 bulan. Hasil dihitung memakai standar pertumbuhan anak WHO.
        </p>
      </div>

      {petugas ? (
        <div role="note" className="glass border-l-4 !border-l-jingga-500 p-4 text-sm">
          <p className="font-extrabold text-jingga-700">Halaman ini hanya kalkulator, hasilnya tidak disimpan.</p>
          <p className="mt-1 text-kelor-900/80">
            Untuk mencatat data Posyandu, tambahkan anak di <b>Data Anak</b>, lalu isi berat dan tinggi di{" "}
            <b>Input Massal</b>.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/kader/anak" className="btn-dark px-4 py-2 text-xs">
              Data Anak (tambah anak)
            </Link>
            <Link href="/kader/input" className="btn-lime px-4 py-2 text-xs">
              Input Massal (simpan pengukuran)
            </Link>
          </div>
        </div>
      ) : user ? (
        <p role="note" className="glass px-4 py-3 text-xs text-kelor-900/80">
          Hasil di halaman ini tidak disimpan. Untuk mencatat pengukuran anakmu, buka{" "}
          <Link href="/anak" className="font-bold text-kelor-700 underline">
            Anak Saya
          </Link>
          .
        </p>
      ) : (
        <p role="note" className="glass px-4 py-3 text-xs text-kelor-900/80">
          Hasil di halaman ini tidak disimpan. Kader yang ingin mencatat data silakan{" "}
          <Link href="/masuk" className="font-bold text-kelor-700 underline">
            masuk
          </Link>{" "}
          dulu.
        </p>
      )}

      <CekForm />
    </div>
  );
}
