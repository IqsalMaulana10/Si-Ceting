import { todayWib } from "@/lib/pengukuran";
import { KebunClient } from "./KebunClient";

export const metadata = {
  title: "Kebun Gizi Keluarga - Si Ceting",
};

export default function KebunPage() {
  const today = todayWib();

  return (
    <div className="space-y-5">
      <div className="glass-dark p-6">
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          🌿 Ketahanan Pangan Rumah Tangga
        </span>
        <h1 className="mt-2 text-2xl font-black">Kebun Gizi Keluarga Candirejo</h1>
        <p className="mt-1 text-sm text-kelor-100">
          Panduan menanam kelor, bayam, kangkung, dan budidaya lele dalam ember (Budikdamber) yang
          tahan musim kering Gunungkidul beserta checklist panen keluarga.
        </p>
      </div>

      <KebunClient today={today} />
    </div>
  );
}
