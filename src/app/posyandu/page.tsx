import { getCurrentUser } from "@/lib/auth";
import { todayWib } from "@/lib/pengukuran";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getDefaultSchedules,
  type PosyanduScheduleItem,
} from "@/lib/posyandu-data";
import {
  PosyanduClient,
  type AbsensiChildItem,
  type RiwayatAbsensiItem,
} from "./PosyanduClient";

export const metadata = {
  title: "Jadwal & Absensi Posyandu Nyawiji - Si Ceting",
};

export default async function PosyanduPage() {
  const user = await getCurrentUser();
  const today = todayWib();
  const db = createAdminClient();

  const isStaff =
    user !== null && ["kader", "bidan", "desa", "admin"].includes(user.role);

  // Ambil jadwal kustom yang disimpan di audit_log
  const { data: customJadwalLogs } = await db
    .from("audit_log")
    .select("id,target,detail,waktu")
    .eq("aksi", "jadwal_posyandu")
    .order("waktu", { ascending: false })
    .limit(50);

  const defaultSchedules = getDefaultSchedules(today);
  const customMap = new Map<string, PosyanduScheduleItem>();
  for (const row of customJadwalLogs ?? []) {
    const d = row.detail as Partial<PosyanduScheduleItem> | null;
    if (d?.dusun && d?.tanggal && !customMap.has(d.dusun)) {
      customMap.set(d.dusun, {
        id: `custom-${row.id}`,
        dusun: d.dusun,
        namaPosyandu: d.namaPosyandu || `Posyandu Nyawiji ${d.dusun}`,
        tanggal: d.tanggal,
        jam: d.jam || "08.00 - 11.00 WIB",
        lokasi: d.lokasi || `Balai Padukuhan ${d.dusun}`,
        agenda:
          d.agenda ||
          "Penimbangan BB, Pengukuran TB, PMT Lokal & Penyuluhan Gizi",
        kaderPenanggungJawab: d.kaderPenanggungJawab || `Kader ${d.dusun}`,
      });
    }
  }

  const mergedSchedules = defaultSchedules
    .map((s) => customMap.get(s.dusun) ?? s)
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal));

  let lockedDusun: string | null = null;
  let childrenList: AbsensiChildItem[] = [];
  let riwayatAbsensi: RiwayatAbsensiItem[] = [];

  if (isStaff && user) {
    const [{ data: dusuns }, { data: childrenRaw }, { data: absensiLogs }] =
      await Promise.all([
        db.from("dusun").select("id,nama"),
        db
          .from("children")
          .select("id,nama,jenis_kelamin,dusun_id,nama_ibu")
          .eq("aktif", true)
          .order("nama"),
        db
          .from("audit_log")
          .select("id,target,detail,waktu")
          .eq("aksi", "absensi_posyandu")
          .order("waktu", { ascending: false })
          .limit(30),
      ]);

    const dusunIdToName = new Map(
      (dusuns ?? []).map((d) => [d.id as number, d.nama as string])
    );

    if (user.role === "kader" && user.dusunId) {
      lockedDusun = dusunIdToName.get(user.dusunId) ?? null;
    }

    childrenList = (childrenRaw ?? []).map((c) => ({
      id: c.id as string,
      nama: c.nama as string,
      jk: (c.jenis_kelamin as "L" | "P") || "L",
      dusun: dusunIdToName.get(c.dusun_id as number) ?? "",
      namaIbu: (c.nama_ibu as string | null) ?? null,
    }));

    riwayatAbsensi = (absensiLogs ?? [])
      .map((row) => {
        const dt = row.detail as Record<string, unknown> | null;
        return {
          id: row.id as number,
          dusun: String(dt?.dusun ?? row.target ?? ""),
          tanggal: String(dt?.tanggal ?? today),
          jumlahHadir: Number(dt?.jumlahHadir ?? 0),
          totalAnakDusun: Number(dt?.totalAnakDusun ?? 0),
          kaderHadir: Number(dt?.kaderHadir ?? 0),
          menuPmt: String(dt?.menuPmt ?? "-"),
          dicatatOleh: String(dt?.dicatatOleh ?? "Kader"),
        };
      })
      .filter((r) => !lockedDusun || r.dusun === lockedDusun);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-br from-kelor-900 to-kelor-700 p-5 text-white">
        <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          📅 Posyandu Nyawiji Candirejo
        </span>
        <h1 className="mt-2 text-2xl font-black">
          Jadwal, Reminder WA & Absensi Posyandu
        </h1>
        <p className="mt-1 text-sm text-kelor-100">
          Pantau jadwal penimbangan bulanan di 20 dusun Desa Candirejo. Kader dapat mengirim
          pengingat WhatsApp satu klik dan mencatat absensi digital.
        </p>
      </div>

      <PosyanduClient
        schedules={mergedSchedules}
        isStaff={isStaff}
        lockedDusun={lockedDusun}
        childrenList={childrenList}
        riwayatAbsensi={riwayatAbsensi}
        today={today}
      />
    </div>
  );
}
