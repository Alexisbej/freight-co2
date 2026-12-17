import { Link } from "react-router";
import { laneSlug, type City } from "~/lib/cities";
import { MODES, type Estimate } from "~/lib/emissions";
import { InsightBanner } from "./InsightBanner";
import { ModeComparison } from "./ModeComparison";
import { RouteMap } from "./RouteMap";

type Props = { estimate: Estimate; from: City; to: City; showLaneLink?: boolean };

export function EstimateView({ estimate, from, to, showLaneLink = false }: Props) {
  const api = `/api/v1/emissions?from=${from.slug}&to=${to.slug}&weight=${estimate.weightTonnes}`;
  return (
    <section aria-labelledby="result-heading" className="mt-8 grid gap-6">
      <InsightBanner estimate={estimate} from={from} to={to} />
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ModeComparison results={estimate.results} />
        </div>
        <div className="grid gap-4 lg:col-span-2">
          <RouteMap from={from} to={to} distanceKm={estimate.greatCircleKm} />
          <aside aria-label="About this estimate" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
            <h2 className="font-semibold text-slate-900">How it's calculated</h2>
            <p className="mt-1">
              Weight × network distance × a well-to-wheel factor per mode:{" "}
              {MODES.map((m) => `${m.id} ${m.gPerTonneKm} g`).join(", ")} CO₂e per tonne-km.
            </p>
            <ul className="mt-3 flex flex-col gap-1.5">
              {showLaneLink && (
                <li>
                  <Link className="text-brand-700 underline" to={`/lanes/${laneSlug(from, to)}`}>
                    Permanent page for {from.name} → {to.name}
                  </Link>
                </li>
              )}
              <li>
                <a className="text-brand-700 underline" href={api}>
                  This estimate as JSON
                </a>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
