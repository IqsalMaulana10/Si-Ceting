import { prevalensi, type RekapDusun } from "@/lib/rekap";

export function RekapTable({ rows }: { rows: RekapDusun[] }) {
  const total = rows.reduce(
    (a, r) => ({
      total: a.total + r.total,
      diukur: a.diukur + r.diukur,
      normal: a.normal + r.normal,
      waspada: a.waspada + r.waspada,
      stunting: a.stunting + r.stunting,
      stunting_berat: a.stunting_berat + r.stunting_berat,
    }),
    { total: 0, diukur: 0, normal: 0, waspada: 0, stunting: 0, stunting_berat: 0 },
  );
  const th = "py-2 pr-2 text-right font-semibold";
  const td = "py-2 pr-2 text-right tabular-nums";
  return (
    <div className="overflow-x-auto rounded-2xl bg-white p-3 shadow-sm ring-1 ring-kelor-100">
      <table className="w-full min-w-[460px] text-sm">
        <thead>
          <tr className="border-b border-neutral-200 text-neutral-500">
            <th className="py-2 pr-2 text-left font-semibold">Dusun</th>
            <th className={th}>Anak</th>
            <th className={th}>Diukur</th>
            <th className={th}>Normal</th>
            <th className={th}>Waspada</th>
            <th className={th}>Stunting</th>
            <th className={th}>%</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {rows.map((r) => {
            const p = prevalensi(r);
            return (
              <tr key={r.dusunId}>
                <td className="py-2 pr-2 font-semibold">{r.dusun}</td>
                <td className={td}>{r.total}</td>
                <td className={td}>{r.diukur}</td>
                <td className={`${td} text-kelor-700`}>{r.normal}</td>
                <td className={`${td} text-amber-600`}>{r.waspada}</td>
                <td className={`${td} font-bold text-red-700`}>{r.stunting + r.stunting_berat}</td>
                <td className={`${td} font-bold ${p >= 20 ? "text-red-700" : p >= 10 ? "text-amber-600" : ""}`}>
                  {r.diukur ? p.toFixed(1) : "-"}
                </td>
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="py-4 text-center text-neutral-500">
                Belum ada data.
              </td>
            </tr>
          )}
        </tbody>
        {rows.length > 0 && (
          <tfoot>
            <tr className="border-t-2 border-neutral-300 font-extrabold">
              <td className="py-2 pr-2">Total</td>
              <td className={td}>{total.total}</td>
              <td className={td}>{total.diukur}</td>
              <td className={td}>{total.normal}</td>
              <td className={td}>{total.waspada}</td>
              <td className={td}>{total.stunting + total.stunting_berat}</td>
              <td className={td}>
                {total.diukur ? (((total.stunting + total.stunting_berat) / total.diukur) * 100).toFixed(1) : "-"}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
      <p className="mt-2 text-xs text-neutral-500">
        % = anak stunting (pendek + sangat pendek) dari anak yang sudah diukur. Berdasarkan pengukuran terakhir.
      </p>
    </div>
  );
}
