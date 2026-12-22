import { BudgetClient } from "./BudgetClient";

export const metadata = {
  title: "Kalkulator Budget 10rb MPASI - Si Ceting",
};

export default function BudgetPage() {
  return (
    <div className="space-y-5">
      <div className="glass-dark p-6">
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          🧮 Solusi Gizi Hemat Candirejo
        </span>
        <h1 className="mt-2 text-2xl font-black">
          &ldquo;Budget 10rb Bisa Masak Apa Hari Ini?&rdquo;
        </h1>
        <p className="mt-1 text-sm text-white/90">
          Makanan bergizi cegah stunting tidak harus mahal. Manfaatkan bahan pekarangan desa dan
          hitung belanja warung harian Ibu di sini.
        </p>
      </div>

      <BudgetClient />
    </div>
  );
}
