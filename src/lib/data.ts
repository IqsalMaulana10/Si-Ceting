import "server-only";

/** Mengambil semua baris (Supabase membatasi 1000 baris per permintaan). */
export async function fetchAll<T>(
  build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  pageSize = 1000,
): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await build(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < pageSize) break;
  }
  return out;
}

export interface ChildRow {
  id: string;
  nama: string;
  jenis_kelamin: "L" | "P";
  tanggal_lahir: string;
  dusun_id: number;
  rt: string | null;
  rw: string | null;
  nama_ibu: string | null;
  parent_id: string | null;
}

export interface LatestRow {
  child_id: string;
  tanggal_ukur: string;
  umur_bulan: number;
  berat_kg: number;
  tinggi_cm: number;
  z_tbu: number | null;
  status: string | null;
  /** Hanya terisi bila diminta (loadChildrenWithLatest dengan pelengkap = true). */
  lingkar_kepala_cm?: number | null;
  lila_cm?: number | null;
}
