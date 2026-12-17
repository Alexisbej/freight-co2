import type { ModeResult } from "~/lib/emissions";
import { formatKg, formatKm } from "~/lib/site";
import { squareUnitKg } from "~/lib/units";
import { MODE_STYLE, ModeIcon } from "./ModeIcon";

const MAX_SQUARES = 240;

/**
 * Unit chart: one square = the same amount of CO₂e for every mode.
 * Unlike bars on a linear axis, rail stays visible next to air, and air's size still shows.
 */
export function ModeComparison({ results }: { results: ModeResult[] }) {
  const road = results.find((r) => r.mode === "road")!;
  const unit = squareUnitKg(road.kgCO2e);

  return (
    <section aria-labelledby="modes-heading" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="modes-heading" className="text-base font-semibold text-slate-900">
          Compare transport modes
        </h2>
        <p className="flex items-center gap-1.5 text-xs text-slate-600">
          <span aria-hidden className="inline-block size-2.5 rounded-[2px] bg-slate-400" />1 square ={" "}
          {formatKg(unit)}
        </p>
      </div>
      <ol className="mt-4 divide-y divide-slate-100">
        {results.map((r, i) => {
          const style = MODE_STYLE[r.mode];
          const squares = Math.max(1, Math.round(r.kgCO2e / unit));
          const shown = Math.min(squares, MAX_SQUARES);
          const vsRoad = road.kgCO2e > 0 ? Math.round((r.kgCO2e / road.kgCO2e - 1) * 100) : 0;
          return (
            <li key={r.mode} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-start gap-3">
                <span className={`grid size-10 shrink-0 place-items-center rounded-full ${style.soft} ${style.text}`}>
                  <ModeIcon mode={r.mode} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-medium text-slate-900">
                      {r.label}
                      {i === 0 && (
                        <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 align-middle text-xs font-medium text-emerald-800">
                          Lowest
                        </span>
                      )}
                    </h3>
                    <p className="text-lg font-semibold tabular-nums text-slate-900">{formatKg(r.kgCO2e)}</p>
                  </div>
                  <p className="text-sm text-slate-600">
                    {formatKm(r.distanceKm)}
                    {" · "}
                    {r.mode === "road" ? (
                      "reference"
                    ) : (
                      <span className={vsRoad < 0 ? "text-emerald-800" : "text-rose-800"}>
                        {vsRoad > 0 ? "+" : "−"}
                        {Math.abs(vsRoad).toLocaleString("en-GB")}% vs road
                      </span>
                    )}
                  </p>
                  <div aria-hidden className="mt-2 flex flex-wrap gap-[3px]">
                    {Array.from({ length: shown }, (_, k) => (
                      <span key={k} className={`size-2.5 rounded-[2px] ${style.fill}`} />
                    ))}
                    {squares > shown && (
                      <span className="ml-1 text-xs leading-[10px] text-slate-600">
                        +{(squares - shown).toLocaleString("en-GB")}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
