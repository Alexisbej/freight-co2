import { Link } from "react-router";
import { LanesChart } from "~/components/LanesChart";
import type { Route } from "./+types/lanes";
import { FEATURED_LANES, getCity, laneSlug } from "~/lib/cities";
import { estimate } from "~/lib/emissions";
import { DEFAULT_LANE_WEIGHT_T, formatKg, SITE_NAME, siteOrigin } from "~/lib/site";

export function loader({ request }: Route.LoaderArgs) {
  const lanes = FEATURED_LANES.map(([a, b]) => {
    const from = getCity(a)!;
    const to = getCity(b)!;
    const e = estimate(from, to, DEFAULT_LANE_WEIGHT_T);
    const road = e.results.find((r) => r.mode === "road")!;
    return {
      slug: laneSlug(from, to),
      label: `${from.name} → ${to.name}`,
      km: e.greatCircleKm,
      roadKg: road.kgCO2e,
      bestKg: e.results[0].kgCO2e,
    };
  }).sort((a, b) => b.roadKg - b.bestKg - (a.roadKg - a.bestKg));
  return { origin: siteOrigin(request), lanes };
}

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: `Popular European freight lanes and their CO₂ · ${SITE_NAME}` },
    {
      name: "description",
      content: `CO₂e of a ${DEFAULT_LANE_WEIGHT_T} t shipment on ${FEATURED_LANES.length} major European freight lanes, by road and by the cleanest alternative.`,
    },
    { tagName: "link", rel: "canonical", href: `${loaderData.origin}/lanes` },
  ];
}

export default function Lanes({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Popular European freight lanes</h1>
      <p className="mt-2 max-w-2xl text-slate-700">
        CO₂e for a {DEFAULT_LANE_WEIGHT_T} t shipment, sorted by how much switching from road to rail saves.
      </p>
      <div className="mt-6">
        <LanesChart rows={loaderData.lanes} />
      </div>
      <h2 className="mt-10 text-lg font-semibold">All lanes</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Lane</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Distance</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Road</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Rail</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Saving</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loaderData.lanes.map((l) => (
              <tr key={l.slug}>
                <th scope="row" className="px-4 py-3 font-normal">
                  <Link className="text-brand-700 underline" to={`/lanes/${l.slug}`}>
                    {l.label}
                  </Link>
                </th>
                <td className="px-4 py-3 text-right tabular-nums">{l.km.toLocaleString("en-GB")} km</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatKg(l.roadKg)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatKg(l.bestKg)}</td>
                <td className="px-4 py-3 text-right font-medium tabular-nums text-brand-800">
                  {formatKg(l.roadKg - l.bestKg)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
