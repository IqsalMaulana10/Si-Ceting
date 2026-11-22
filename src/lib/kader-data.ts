import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CurrentUser } from "@/lib/auth";
import { fetchAll, type ChildRow, type LatestRow } from "@/lib/data";

/** Dusun yang sedang dilihat: kader terkunci ke dusunnya; bidan/admin/desa bisa memilih (null = semua). */
export function resolveDusun(user: CurrentUser, param: string | undefined): number | null {
  if (user.role === "kader") return user.dusunId;
  const n = Number(param);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export interface ChildWithLatest {
  child: ChildRow;
  latest: LatestRow | null;
}

/** Semua anak (aktif) + pengukuran terakhirnya, terfilter oleh RLS pengguna. */
export async function loadChildrenWithLatest(
  db: SupabaseClient,
  dusunId: number | null,
): Promise<ChildWithLatest[]> {
  const children = await fetchAll<ChildRow>((from, to) => {
    let q = db
      .from("children")
      .select("id,nama,jenis_kelamin,tanggal_lahir,dusun_id,rt,rw,nama_ibu,parent_id")
      .eq("aktif", true)
      .order("nama")
      .range(from, to);
    if (dusunId) q = q.eq("dusun_id", dusunId);
    return q;
  });
  const latest = await fetchAll<LatestRow>((from, to) =>
    db
      .from("child_latest")
      .select("child_id,tanggal_ukur,umur_bulan,berat_kg,tinggi_cm,z_tbu,status")
      .order("child_id")
      .range(from, to),
  );
  const map = new Map(latest.map((l) => [l.child_id, l]));
  return children.map((child) => ({ child, latest: map.get(child.id) ?? null }));
}

export interface Ringkasan {
  total: number;
  diukur: number;
  normal: number;
  waspada: number;
  stunting: number;
  stunting_berat: number;
}

export function ringkas(rows: ChildWithLatest[]): Ringkasan {
  const r: Ringkasan = { total: rows.length, diukur: 0, normal: 0, waspada: 0, stunting: 0, stunting_berat: 0 };
  for (const { latest } of rows) {
    if (!latest?.status) continue;
    r.diukur++;
    const s = latest.status as keyof Ringkasan;
    if (s in r) r[s]++;
  }
  return r;
}
