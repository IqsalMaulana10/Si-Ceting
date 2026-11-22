import { todayWib } from "@/lib/pengukuran";
import { KebunClient } from "./KebunClient";

export const metadata = {
  title: "Kebun Gizi Keluarga - Si Ceting",
};

export default function KebunPage() {
  const today = todayWib();

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-kelor-900 to-kelor-700 p-5 text-white">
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
