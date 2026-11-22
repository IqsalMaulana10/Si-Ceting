import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge, formatTanggal, umurLabel } from "@/components/StatusBadge";
import { ageInMonths, LABEL, type Sex } from "@/lib/who/zscore";
import { todayWib } from "@/lib/pengukuran";
import { DISCLAIMER } from "@/lib/constants";
import { HubungkanForm, PengukuranForm, RiwayatChart } from "../AnakClient";

export const metadata = { title: "Data Anak - Si Ceting" };

interface M {
  id: string;
  tanggal_ukur: string;
  umur_bulan: number;
  berat_kg: number;
  tinggi_cm: number;
  z_tbu: number | null;
  z_bbu: number | null;
  z_bbtb: number | null;
  kategori_tbu: string | null;
  status: string | null;
  sumber: string;
}

export default async function AnakDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await createClient();

  // RLS: hanya anak yang boleh dilihat pengguna ini yang akan muncul
  const { data: c } = await db
    .from("children")
    .select("id,nama,jenis_kelamin,tanggal_lahir,dusun_id,rt,rw,nama_ibu,parent_id")
    .eq("id", id)
    .eq("aktif", true)
    .maybeSingle();
  if (!c) notFound();

  const [{ data: dusun }, { data: ms }] = await Promise.all([
    db.from("dusun").select("nama").eq("id", c.dusun_id).maybeSingle(),
    db
      .from("measurements")
      .select("id,tanggal_ukur,umur_bulan,berat_kg,tinggi_cm,z_tbu,z_bbu,z_bbtb,kategori_tbu,status,sumber")
      .eq("child_id", id)
      .order("tanggal_ukur", { ascending: false }),
  ]);
  const hist = (ms ?? []) as M[];
  const today = todayWib();

  const bolehIsi =
    user.role === "admin" ||
    user.role === "bidan" ||
    (user.role === "kader" && user.dusunId === c.dusun_id) ||
    (user.role === "warga" && c.parent_id === user.id);
  const petugas = user.role === "admin" || user.role === "bidan" || (user.role === "kader" && user.dusunId === c.dusun_id);

  const sex = c.jenis_kelamin as Sex;
  const latest = hist[0];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-kelor-100">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold">
              {sex === "L" ? "👦" : "👧"} {c.nama}
            </h1>
            <p className="text-sm text-neutral-600">
              {umurLabel(ageInMonths(c.tanggal_lahir, today))} · lahir {formatTanggal(c.tanggal_lahir)}
            </p>
            <p className="text-sm text-neutral-600">
              Dusun {dusun?.nama}
              {c.rt || c.rw ? ` · RT ${c.rt ?? "-"}/RW ${c.rw ?? "-"}` : ""}
              {c.nama_ibu ? ` · Ibu: ${c.nama_ibu}` : ""}
            </p>
          </div>
          <StatusBadge status={latest?.status} />
        </div>
        {latest && (
          <p className="mt-3 rounded-xl bg-kelor-50 px-3 py-2 text-sm text-kelor-900">
            Pengukuran terakhir {formatTanggal(latest.tanggal_ukur)}: <b>{latest.berat_kg} kg</b>,{" "}
            <b>{latest.tinggi_cm} cm</b>. Tinggi menurut umur:{" "}
            <b>{latest.kategori_tbu ? LABEL[latest.kategori_tbu] : "-"}</b> (z {latest.z_tbu}).
          </p>
        )}
      </div>

      {hist.length > 0 && (
        <RiwayatChart
          sex={sex}
          tinggi={hist.map((m) => ({ month: m.umur_bulan, value: Number(m.tinggi_cm) }))}
          berat={hist.map((m) => ({ month: m.umur_bulan, value: Number(m.berat_kg) }))}
        />
      )}

      {bolehIsi && <PengukuranForm childId={c.id} birthDate={c.tanggal_lahir} today={today} />}

      <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-kelor-100">
        <h2 className="mb-2 text-lg font-extrabold text-kelor-900">Riwayat</h2>
        {hist.length === 0 ? (
          <p className="text-sm text-neutral-500">Belum ada pengukuran.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead>
                <tr className="text-left text-neutral-500">
                  <th className="py-1 pr-2 font-semibold">Tanggal</th>
                  <th className="py-1 pr-2 font-semibold">Umur</th>
                  <th className="py-1 pr-2 font-semibold">BB</th>
                  <th className="py-1 pr-2 font-semibold">TB</th>
                  <th className="py-1 pr-2 font-semibold">z TB/U</th>
                  <th className="py-1 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {hist.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-2">{formatTanggal(m.tanggal_ukur)}</td>
                    <td className="py-2 pr-2">{umurLabel(m.umur_bulan)}</td>
                    <td className="py-2 pr-2">{m.berat_kg}</td>
                    <td className="py-2 pr-2">{m.tinggi_cm}</td>
                    <td className="py-2 pr-2 font-mono">{m.z_tbu}</td>
                    <td className="py-2">
                      <StatusBadge status={m.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {petugas && !c.parent_id && <HubungkanForm childId={c.id} />}

      <p className="rounded-xl bg-neutral-100 px-4 py-3 text-xs text-neutral-600">{DISCLAIMER}</p>
    </div>
  );
}
