import Link from "next/link";
import { ResepClient } from "./ResepClient";

export const metadata = {
  title: "Menu MPASI & Gizi Murah - Si Ceting",
};

export default function ResepPage() {
  return (
    <div className="space-y-5">
      <div className="glass-dark p-6">
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          🍲 Dapur Gizi Candirejo
        </span>
        <h1 className="mt-2 text-2xl font-black">Menu MPASI & Gizi Lokal Murah</h1>
        <p className="mt-1 text-sm text-kelor-100">
          Resep padat protein hewani & zat besi dari bahan sekitar desa (daun kelor, telur, tempe,
          lele, bayam) lengkap dengan takaran sesuai umur anak.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/budget"
            className="btn-lime px-4 py-2 text-xs"
          >
            🧮 Buka Kalkulator Budget 10rb →
          </Link>
          <Link
            href="/kebun"
            className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
          >
            🌿 Tanam Bahan di Pekarangan
          </Link>
        </div>
      </div>

      <ResepClient />
    </div>
  );
}
