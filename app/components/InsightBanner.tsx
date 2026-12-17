import type { City } from "~/lib/cities";
import type { Estimate } from "~/lib/emissions";
import { formatKg, formatKm } from "~/lib/site";
import { CAR_KG_PER_KM } from "~/lib/units";

type Props = { estimate: Estimate; from: City; to: City };

/** The answer first: which mode to pick and what it saves, in a unit people can picture. */
export function InsightBanner({ estimate, from, to }: Props) {
  const best = estimate.results[0];
  const road = estimate.results.find((r) => r.mode === "road")!;
  const saving = estimate.bestSavingVsRoadKg;
  const pct = road.kgCO2e > 0 ? Math.round((saving / road.kgCO2e) * 100) : 0;
  const carKm = Math.round(saving / CAR_KG_PER_KM / 10) * 10;
  const bestName = best.label.split(" (")[0].toLowerCase();

  return (
    <div
      aria-live="polite"
      className="rounded-2xl bg-gradient-to-br from-brand-800 to-brand-700 p-6 text-white shadow-sm sm:p-8"
    >
      <p className="text-sm text-emerald-100">
        {estimate.weightTonnes.toLocaleString("en-GB")} t · {from.name} → {to.name} ·{" "}
        {formatKm(estimate.greatCircleKm)} as the crow flies
      </p>
      {best.mode === "road" ? (
        <h2 id="result-heading" className="mt-2 text-2xl font-semibold sm:text-3xl">
          Road is already the cleanest option: {formatKg(road.kgCO2e)}
        </h2>
      ) : (
        <>
          <h2 id="result-heading" className="mt-2 text-2xl font-semibold sm:text-3xl">
            Ship by {bestName} and save {formatKg(saving)}
          </h2>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            <Stat value={`−${pct}%`} label="emissions vs road" />
            <Stat value={formatKg(best.kgCO2e)} label={`by ${bestName}, instead of ${formatKg(road.kgCO2e)}`} />
            <Stat value={`≈ ${carKm.toLocaleString("en-GB")} km`} label="of car driving avoided" />
          </div>
        </>
      )}
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <p className="flex flex-col">
      <span className="text-2xl font-semibold tabular-nums">{value}</span>
      <span className="text-sm text-emerald-100">{label}</span>
    </p>
  );
}
