import ExcelJS from "exceljs";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { loadChildrenWithLatest, resolveDusun } from "@/lib/kader-data";
import { prevalensi, rekapPerDusun } from "@/lib/rekap";
import { todayWib } from "@/lib/pengukuran";
import { ageInMonths } from "@/lib/who/zscore";
import { STATUS_LABEL_UI } from "@/components/StatusBadge";
import { klasifikasiLila, LILA_LABEL } from "@/lib/ukuran-pelengkap";
import { createAdminClient } from "@/lib/supabase/admin";
import type { StatusStunting } from "@/lib/who/zscore";

export const dynamic = "force-dynamic";

const WARNA: Record<string, string> = {
  normal: "FFD7ECD8",
  waspada: "FFFDE9A8",
  stunting: "FFFFD9B3",
  stunting_berat: "FFF5B7B1",
};

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user || !["kader", "bidan", "admin", "desa"].includes(user.role)) {
    return new Response("Tidak diizinkan", { status: 403 });
  }
  const param = new URL(request.url).searchParams.get("dusun") ?? undefined;
  const dusunId = resolveDusun(user, param);

  const db = await createClient();
  const { data: dusun } = await db.from("dusun").select("id,nama").order("nama");
  const nama = new Map((dusun ?? []).map((d) => [d.id, d.nama]));
  const rows = await loadChildrenWithLatest(db, dusunId, true);
  const rekap = rekapPerDusun(rows, dusun ?? []);
  const today = todayWib();

  const wb = new ExcelJS.Workbook();
  wb.creator = "Si Ceting";
  wb.created = new Date();

  // --- Sheet 1: rekap per dusun
  const s1 = wb.addWorksheet("Rekap per Dusun");
  s1.addRow([`Rekap Stunting Desa Candirejo${dusunId ? ` - Dusun ${nama.get(dusunId)}` : ""}`]);
  s1.getRow(1).font = { bold: true, size: 14 };
  s1.addRow([`Dicetak: ${today}`]);
  s1.addRow([]);
  const h1 = s1.addRow(["Dusun", "Jumlah Anak", "Sudah Diukur", "Normal", "Waspada", "Stunting", "Stunting Berat", "% Stunting"]);
  h1.font = { bold: true };
  h1.eachCell((c) => {
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD7ECD8" } };
  });
  for (const r of rekap) {
    s1.addRow([r.dusun, r.total, r.diukur, r.normal, r.waspada, r.stunting, r.stunting_berat, Number(prevalensi(r).toFixed(1))]);
  }
  const sum = (k: "total" | "diukur" | "normal" | "waspada" | "stunting" | "stunting_berat") =>
    rekap.reduce((a, r) => a + r[k], 0);
  const tot = s1.addRow(["TOTAL", sum("total"), sum("diukur"), sum("normal"), sum("waspada"), sum("stunting"), sum("stunting_berat"),
    sum("diukur") ? Number((((sum("stunting") + sum("stunting_berat")) / sum("diukur")) * 100).toFixed(1)) : 0]);
  tot.font = { bold: true };
  s1.columns.forEach((c, i) => (c.width = i === 0 ? 22 : 14));

  // --- Sheet 2: data anak
  const s2 = wb.addWorksheet("Data Anak");
  const h2 = s2.addRow([
    "No", "Nama Anak", "JK", "Tgl Lahir", "Umur (bln)", "Dusun", "RT", "RW", "Nama Ibu",
    "Tgl Ukur Terakhir", "BB (kg)", "TB/PB (cm)", "LK (cm)", "LILA (cm)", "Status LILA", "Z-score TB/U", "Status",
  ]);
  h2.font = { bold: true };
  h2.eachCell((c) => {
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD7ECD8" } };
  });
  rows
    .slice()
    .sort((a, b) => (nama.get(a.child.dusun_id) ?? "").localeCompare(nama.get(b.child.dusun_id) ?? "") || a.child.nama.localeCompare(b.child.nama))
    .forEach(({ child, latest }, i) => {
      const status = latest?.status ?? null;
      const row = s2.addRow([
        i + 1,
        child.nama,
        child.jenis_kelamin === "L" ? "L" : "P",
        child.tanggal_lahir,
        ageInMonths(child.tanggal_lahir, today),
        nama.get(child.dusun_id) ?? "",
        child.rt ?? "",
        child.rw ?? "",
        child.nama_ibu ?? "",
        latest?.tanggal_ukur ?? "",
        latest ? Number(latest.berat_kg) : "",
        latest ? Number(latest.tinggi_cm) : "",
        latest?.lingkar_kepala_cm != null ? Number(latest.lingkar_kepala_cm) : "",
        latest?.lila_cm != null ? Number(latest.lila_cm) : "",
        (() => {
          const k = latest ? klasifikasiLila(latest.lila_cm != null ? Number(latest.lila_cm) : null, latest.umur_bulan) : null;
          return k ? LILA_LABEL[k] : "";
        })(),
        latest?.z_tbu != null ? Number(latest.z_tbu) : "",
        status ? STATUS_LABEL_UI[status as StatusStunting] : "Belum diukur",
      ]);
      if (status && WARNA[status]) {
        row.getCell(17).fill = { type: "pattern", pattern: "solid", fgColor: { argb: WARNA[status] } };
      }
    });
  s2.columns.forEach((c, i) => (c.width = [5, 26, 5, 12, 11, 18, 5, 5, 22, 16, 9, 11, 9, 10, 18, 13, 16][i] ?? 12));
  s2.views = [{ state: "frozen", ySplit: 1 }];
  s2.autoFilter = { from: "A1", to: "Q1" };

  const buf = await wb.xlsx.writeBuffer();
  await createAdminClient()
    .from("audit_log")
    .insert({ actor: user.id, aksi: "export_excel", target: dusunId ? String(dusunId) : "semua" });

  return new Response(buf as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="rekap-stunting-candirejo-${today}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
