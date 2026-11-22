import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { loadChildrenWithLatest, resolveDusun } from "@/lib/kader-data";
import { todayWib } from "@/lib/pengukuran";
import { formatTanggal } from "@/components/StatusBadge";
import { DusunFilter } from "../KaderNav";
import { BulkInput } from "./BulkInput";

export const metadata = { title: "Input Massal - Si Ceting" };

export default async function InputMassal({ searchParams }: { searchParams: Promise<{ dusun?: string }> }) {
  const user = await requireUser(["kader", "bidan", "admin"]);
  const sp = await searchParams;
  const dusunId = resolveDusun(user, sp.dusun);
  const db = await createClient();
  const { data: dusun } = await db.from("dusun").select("id,nama").order("nama");
  const rows = dusunId || user.role === "kader" ? await loadChildrenWithLatest(db, dusunId) : [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-kelor-900">Input Massal</h1>
        <p className="text-sm text-neutral-600">Catat berat dan tinggi banyak anak sekaligus saat posyandu.</p>
      </div>

      {user.role !== "kader" && (
        <Suspense fallback={null}>
          <DusunFilter dusun={dusun ?? []} selected={dusunId} />
        </Suspense>
      )}

      {user.role !== "kader" && !dusunId ? (
        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Pilih dusun terlebih dahulu untuk memulai input.
        </p>
      ) : (
        <BulkInput
          today={todayWib()}
          anak={rows.map(({ child, latest }) => ({
            id: child.id,
            nama: child.nama,
            jk: child.jenis_kelamin,
            lahir: child.tanggal_lahir,
            prev: latest ? `${formatTanggal(latest.tanggal_ukur)}: ${latest.berat_kg}kg/${latest.tinggi_cm}cm` : null,
          }))}
        />
      )}
    </div>
  );
}
