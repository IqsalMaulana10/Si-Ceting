import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge, formatTanggal, umurLabel } from "@/components/StatusBadge";
import { ageInMonths } from "@/lib/who/zscore";
import { todayWib } from "@/lib/pengukuran";
import type { ChildRow, LatestRow } from "@/lib/data";

export const metadata = { title: "Anak Saya - Si Ceting" };

export default async function AnakSayaPage() {
  const user = await requireUser(["warga"]);
  const db = await createClient();
  const { data: anak } = await db
    .from("children")
    .select("id,nama,jenis_kelamin,tanggal_lahir,dusun_id,rt,rw,nama_ibu,parent_id")
    .eq("aktif", true)
    .order("tanggal_lahir", { ascending: false });
  const list = (anak ?? []) as ChildRow[];
  const { data: latestRaw } = list.length
    ? await db
        .from("measurements")
        .select("child_id,tanggal_ukur,umur_bulan,berat_kg,tinggi_cm,z_tbu,status")
        .in("child_id", list.map((c) => c.id))
        .order("tanggal_ukur", { ascending: false })
    : { data: [] };
  const last = new Map<string, LatestRow>();
  for (const m of (latestRaw ?? []) as LatestRow[]) {
    if (!last.has(m.child_id)) last.set(m.child_id, m);
  }
  const today = todayWib();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold text-kelor-900">Halo, {user.nama} 👋</h1>
        <p className="text-sm text-neutral-600">Pantau tumbuh kembang anak Anda di sini.</p>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl bg-white p-5 text-sm text-neutral-600 shadow-sm ring-1 ring-kelor-100">
          Belum ada data anak yang terhubung ke akun Anda. Minta kader atau admin desa untuk
          mendaftarkan anak Anda.
        </div>
      ) : (
        <ul className="space-y-3">
          {list.map((c) => {
            const l = last.get(c.id);
            return (
              <li key={c.id}>
                <Link
                  href={`/anak/${c.id}`}
                  className="block rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-100 hover:ring-kelor-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-lg font-extrabold">
                        {c.jenis_kelamin === "L" ? "👦" : "👧"} {c.nama}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {umurLabel(ageInMonths(c.tanggal_lahir, today))} · lahir {formatTanggal(c.tanggal_lahir)}
                      </p>
                    </div>
                    <StatusBadge status={l?.status} />
                  </div>
                  {l && (
                    <p className="mt-2 text-sm text-neutral-600">
                      Terakhir {formatTanggal(l.tanggal_ukur)}: {l.berat_kg} kg · {l.tinggi_cm} cm
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <Link
        href="/cek"
        className="block rounded-2xl bg-kelor-100 px-4 py-3 text-center font-bold text-kelor-900"
      >
        Coba kalkulator cepat (tanpa menyimpan)
      </Link>
    </div>
  );
}
