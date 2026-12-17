import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { niceStep } from "~/lib/units";

type Row = { label: string; roadKg: number; bestKg: number };

const fmt = (kg: number) => `${(kg / 1000).toLocaleString("en-GB", { maximumFractionDigits: 2 })} t`;

/** Road vs rail per lane, on one shared axis: the gap between the two bars is the saving. */
export function LanesChart({ rows }: { rows: Row[] }) {
  const max = Math.max(...rows.map((r) => r.roadKg));
  const step = niceStep(max / 5);
  const ticks = Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);

  return (
    <figure className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <figcaption>
          <span className="block text-base font-semibold text-slate-900">Road vs rail, CO₂e for 20 t</span>
          <span className="mt-1 block text-sm text-slate-600">
            The gap between each pair of bars is what switching to rail saves.
          </span>
        </figcaption>
        <ul className="flex gap-4 text-sm text-slate-700" aria-hidden="true">
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-[2px] bg-amber-600" />
            Road
          </li>
          <li className="flex items-center gap-1.5">
            <span className="size-3 rounded-[2px] bg-emerald-600" />
            Rail
          </li>
        </ul>
      </div>
      <div aria-hidden="true" className="mt-4">
        <BarChart
          responsive
          accessibilityLayer={false}
          style={{ width: "100%", height: rows.length * 46 + 30 }}
          data={rows}
          layout="vertical"
          margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
          barGap={2}
          barCategoryGap={10}
        >
          <CartesianGrid horizontal={false} stroke="#e2e8f0" />
          <XAxis
            type="number"
            domain={[0, ticks[ticks.length - 1]]}
            ticks={ticks}
            tickFormatter={fmt}
            tick={{ fill: "#475569", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={150}
            tick={{ fill: "#334155", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            formatter={(v) => fmt(Number(v))}
            contentStyle={{ borderRadius: 8, borderColor: "#e2e8f0", fontSize: 13 }}
          />
          <Bar name="Road" dataKey="roadKg" fill="#d97706" radius={[0, 3, 3, 0]} isAnimationActive={false} />
          <Bar name="Rail" dataKey="bestKg" fill="#059669" radius={[0, 3, 3, 0]} isAnimationActive={false} />
        </BarChart>
      </div>
    </figure>
  );
}
