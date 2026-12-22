import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { loadChildrenWithLatest, resolveDusun } from "@/lib/kader-data";
import { rekapPerDusun } from "@/lib/rekap";
import { RekapTable } from "@/components/RekapTable";
import { DusunFilter } from "../KaderNav";

export const metadata = { title: "Rekap - Si Ceting" };

export default async function RekapPage({ searchParams }: { searchParams: Promise<{ dusun?: string }> }) {
  const user = await requireUser(["kader", "bidan", "admin"]);
  const sp = await searchParams;
  const dusunId = resolveDusun(user, sp.dusun);
  const db = await createClient();
  const { data: dusun } = await db.from("dusun").select("id,nama").order("nama");
  const rows = await loadChildrenWithLatest(db, dusunId);
  const rekap = rekapPerDusun(rows, dusun ?? []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-kelor-900">Rekap Stunting</h1>
        <p className="text-sm text-neutral-600">Ringkasan per dusun untuk laporan.</p>
      </div>
      {user.role !== "kader" && (
        <Suspense fallback={null}>
          <DusunFilter dusun={dusun ?? []} selected={dusunId} />
        </Suspense>
      )}
      <RekapTable rows={rekap} />
      <a
        href={`/laporan/export${dusunId ? `?dusun=${dusunId}` : ""}`}
        className="block rounded-full bg-kelor-700 px-4 py-4 text-center text-lg font-extrabold text-white shadow hover:bg-kelor-900"
      >
        ⬇️ Unduh Excel
      </a>
    </div>
  );
}
