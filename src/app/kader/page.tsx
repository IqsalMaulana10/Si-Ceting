import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { loadChildrenWithLatest, resolveDusun, ringkas } from "@/lib/kader-data";
import { StatusBadge, formatTanggal } from "@/components/StatusBadge";
import { ROLE_LABEL } from "@/lib/auth-shared";
import Link from "next/link";
import { DusunFilter } from "./KaderNav";

export const metadata = { title: "Kader - Si Ceting" };

export default async function KaderHome({ searchParams }: { searchParams: Promise<{ dusun?: string }> }) {
  const user = await requireUser(["kader", "bidan", "admin"]);
  const sp = await searchParams;
  const dusunId = resolveDusun(user, sp.dusun);
  const db = await createClient();
  const { data: dusun } = await db.from("dusun").select("id,nama").order("nama");
  const rows = await loadChildrenWithLatest(db, dusunId);
  const r = ringkas(rows);
  const nama = dusun?.find((d) => d.id === dusunId)?.nama;
  const perhatian = rows
    .filter((x) => x.latest && x.latest.status && x.latest.status !== "normal")
    .sort((a, b) => Number(a.latest!.z_tbu) - Number(b.latest!.z_tbu));

  const kartu = [
    { label: "Anak terdaftar", v: r.total, c: "text-neutral-900" },
    { label: "Normal", v: r.normal, c: "text-kelor-700" },
    { label: "Waspada", v: r.waspada, c: "text-amber-600" },
    { label: "Stunting", v: r.stunting + r.stunting_berat, c: "text-red-700" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-kelor-900">
          {user.role === "kader" ? `Kader ${user.nama.split(" ")[0]}` : ROLE_LABEL[user.role]}
        </h1>
        <p className="text-sm text-neutral-600">{nama ? `Dusun ${nama}` : "Semua dusun"}</p>
      </div>

      {user.role !== "kader" && (
        <Suspense fallback={null}>
          <DusunFilter dusun={dusun ?? []} selected={dusunId} />
        </Suspense>
      )}

      <div className="grid grid-cols-2 gap-3">
        {kartu.map((k) => (
          <div key={k.label} className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-neutral-100">
            <p className={`text-3xl font-extrabold ${k.c}`}>{k.v}</p>
            <p className="text-sm text-neutral-600">{k.label}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-neutral-500">
        {r.total - r.diukur} anak belum pernah diukur. Status berdasarkan pengukuran terakhir tiap anak.
      </p>

      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100">
        <h2 className="mb-2 text-lg font-extrabold text-kelor-900">Perlu perhatian ({perhatian.length})</h2>
        {perhatian.length === 0 ? (
          <p className="text-sm text-neutral-500">Tidak ada anak berstatus waspada atau stunting.</p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {perhatian.slice(0, 20).map(({ child, latest }) => (
              <li key={child.id}>
                <Link href={`/anak/${child.id}`} className="flex items-center justify-between gap-2 py-2.5">
                  <span>
                    <span className="block font-bold">{child.nama}</span>
                    <span className="block text-xs text-neutral-500">
                      diukur {formatTanggal(latest!.tanggal_ukur)} · z {latest!.z_tbu}
                    </span>
                  </span>
                  <StatusBadge status={latest!.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
