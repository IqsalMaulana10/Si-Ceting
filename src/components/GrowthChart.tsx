"use client";

import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getCurve, type Sex } from "@/lib/who/zscore";

export interface ChartPoint {
  month: number;
  value: number;
}

interface Props {
  indicator: "tbu" | "bbu";
  sex: Sex;
  points: ChartPoint[];
}

/** Grafik standar WHO (garis -3, -2, median, +2, +3 SD) + titik anak. */
export function GrowthChart({ indicator, sex, points }: Props) {
  const curve = getCurve(indicator, sex);
  const data = curve.map((c) => ({
    month: c.month,
    sd3neg: c.sd3neg,
    sd2neg: c.sd2neg,
    median: c.median,
    sd2: c.sd2,
    sd3: c.sd3,
  }));
  const unit = indicator === "tbu" ? "cm" : "kg";
  const maxMonth = Math.max(24, ...points.map((p) => p.month + 6));
  const xMax = Math.min(60, Math.ceil(maxMonth / 6) * 6);
  const visible = data.filter((d) => d.month <= xMax);

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={visible} margin={{ top: 12, right: 8, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="month"
            type="number"
            domain={[0, xMax]}
            tickCount={Math.min(xMax / 6 + 1, 11)}
            tick={{ fontSize: 11 }}
            label={{ value: "Umur (bulan)", position: "insideBottom", offset: -2, fontSize: 11 }}
            height={36}
          />
          <YAxis
            domain={["auto", "auto"]}
            tick={{ fontSize: 11 }}
            tickFormatter={(v) => String(v)}
            label={{ value: unit, position: "insideTopLeft", offset: 0, fontSize: 11 }}
            width={40}
          />
          <Tooltip
            formatter={(v, name) => [`${v} ${unit}`, String(name)]}
            labelFormatter={(l) => `Umur ${l} bulan`}
          />
          <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
          <Line dataKey="sd3neg" name="-3 SD" stroke="#c62828" dot={false} strokeWidth={1.5} />
          <Line dataKey="sd2neg" name="-2 SD" stroke="#ef6c00" dot={false} strokeWidth={1.5} />
          <Line dataKey="median" name="Median" stroke="#3f7a2e" dot={false} strokeWidth={2} />
          <Line dataKey="sd2" name="+2 SD" stroke="#ef6c00" dot={false} strokeDasharray="4 3" legendType="none" />
          <Line dataKey="sd3" name="+3 SD" stroke="#c62828" dot={false} strokeDasharray="4 3" legendType="none" />
          <Scatter
            data={[...points].sort((a, b) => a.month - b.month).map((p) => ({ month: p.month, anak: p.value }))}
            line={{ stroke: "#1d4ed8", strokeWidth: 2 }}
            dataKey="anak"
            name="Anak"
            fill="#1d4ed8"
            shape="circle"
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}


