import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { loadChildrenWithLatest, resolveDusun } from "@/lib/kader-data";
import { StatusBadge, umurLabel } from "@/components/StatusBadge";
import { ageInMonths } from "@/lib/who/zscore";
import { todayWib } from "@/lib/pengukuran";
import { DusunFilter } from "../KaderNav";
import { TambahAnakForm } from "./TambahAnakForm";

export const metadata = { title: "Data Anak - Si Ceting" };

export default async function DataAnak({
  searchParams,
}: {
  searchParams: Promise<{ dusun?: string; q?: string }>;
}) {
  const user = await requireUser(["kader", "bidan", "admin"]);
  const sp = await searchParams;
  const dusunId = resolveDusun(user, sp.dusun);
  const q = (sp.q ?? "").trim().toLowerCase();
  const db = await createClient();
  const { data: dusun } = await db.from("dusun").select("id,nama").order("nama");
  const dusunNama = new Map((dusun ?? []).map((d) => [d.id, d.nama]));
  const all = await loadChildrenWithLatest(db, dusunId);
  const rows = q
    ? all.filter(({ child }) => `${child.nama} ${child.nama_ibu ?? ""}`.toLowerCase().includes(q))
    : all;
  const today = todayWib();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-kelor-900">Data Anak ({all.length})</h1>

      {user.role !== "kader" && (
        <Suspense fallback={null}>
          <DusunFilter dusun={dusun ?? []} selected={dusunId} />
        </Suspense>
      )}

      <form className="flex gap-2">
        {dusunId && user.role !== "kader" && <input type="hidden" name="dusun" value={dusunId} />}
        <input
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder="Cari nama anak atau ibu"
          className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base"
        />
        <button className="rounded-xl bg-kelor-700 px-4 font-bold text-white">Cari</button>
      </form>

      <TambahAnakForm dusun={dusun ?? []} dusunTerkunci={user.role === "kader" ? user.dusunId : null} today={today} />

      <ul className="space-y-2">
        {rows.map(({ child, latest }) => (
          <li key={child.id}>
            <Link
              href={`/anak/${child.id}`}
              className="flex items-center justify-between gap-2 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-neutral-100 hover:ring-kelor-200"
            >
              <span>
                <span className="block font-bold">
                  {child.jenis_kelamin === "L" ? "👦" : "👧"} {child.nama}
                </span>
                <span className="block text-xs text-neutral-500">
                  {umurLabel(ageInMonths(child.tanggal_lahir, today))} · {dusunNama.get(child.dusun_id)}
                  {child.nama_ibu ? ` · Ibu ${child.nama_ibu}` : ""}
                  {child.parent_id ? "" : " · belum ada akun ortu"}
                </span>
              </span>
              <StatusBadge status={latest?.status} />
            </Link>
          </li>
        ))}
        {rows.length === 0 && <li className="text-sm text-neutral-500">Tidak ada data.</li>}
      </ul>
    </div>
  );
}
