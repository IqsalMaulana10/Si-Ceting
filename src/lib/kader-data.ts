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

/**
 * Semua anak (aktif) + pengukuran terakhirnya, terfilter oleh RLS pengguna.
 * Query langsung ke tabel measurements tanpa ketergantungan view SQL terpisah.
 */
export async function loadChildrenWithLatest(
  db: SupabaseClient,
  dusunId: number | null,
  pelengkap = false,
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

  if (children.length === 0) return [];

  // LK/LILA hanya dibaca bila diminta (export), agar halaman lain tidak bergantung pada migrasi 0003.
  const KOLOM_DASAR = "child_id,tanggal_ukur,umur_bulan,berat_kg,tinggi_cm,z_tbu,status";
  const ambil = (kolom: string) =>
    fetchAll<LatestRow>((from, to) =>
      db
        .from("measurements")
        .select(kolom)
        .returns<LatestRow[]>()
        .order("tanggal_ukur", { ascending: false })
        .range(from, to),
    );

  // Ambil pengukuran dari tabel measurements secara langsung.
  // Bila migrasi 0003 belum dijalankan (kolom LK/LILA belum ada), tetap tampilkan data dasarnya.
  let measurements: LatestRow[];
  try {
    measurements = await ambil(pelengkap ? `${KOLOM_DASAR},lingkar_kepala_cm,lila_cm` : KOLOM_DASAR);
  } catch (e) {
    const kolomHilang = e instanceof Error && /lingkar_kepala_cm|lila_cm/.test(e.message);
    if (!pelengkap || !kolomHilang) throw e;
    measurements = await ambil(KOLOM_DASAR);
  }

  // Ambil pengukuran paling baru untuk setiap anak
  const latestMap = new Map<string, LatestRow>();
  for (const m of measurements) {
    if (!latestMap.has(m.child_id)) {
      latestMap.set(m.child_id, m);
    }
  }

  return children.map((child) => ({
    child,
    latest: latestMap.get(child.id) ?? null,
  }));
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
