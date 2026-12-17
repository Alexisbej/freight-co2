import { data, Link } from "react-router";
import type { Route } from "./+types/lane";
import { EstimateView } from "~/components/EstimateView";
import { FEATURED_LANES, getCity, laneSlug, parseLaneSlug } from "~/lib/cities";
import { estimate } from "~/lib/emissions";
import { DEFAULT_LANE_WEIGHT_T, formatKg, SITE_NAME, siteOrigin } from "~/lib/site";

export function loader({ params, request }: Route.LoaderArgs) {
  const lane = parseLaneSlug(params.slug);
  if (!lane) throw data("Lane not found", { status: 404 });
  const [from, to] = lane;
  const related = FEATURED_LANES.filter(([a, b]) => a === from.slug || b === to.slug || a === to.slug)
    .map(([a, b]) => [getCity(a)!, getCity(b)!] as const)
    .filter(([a, b]) => !(a.slug === from.slug && b.slug === to.slug))
    .slice(0, 4)
    .map(([a, b]) => ({ slug: laneSlug(a, b), label: `${a.name} to ${b.name}` }));

  return {
    origin: siteOrigin(request),
    from,
    to,
    estimate: estimate(from, to, DEFAULT_LANE_WEIGHT_T),
    related,
  };
}

export function headers() {
  return { "Cache-Control": "public, max-age=300, s-maxage=86400" };
}

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData) return [{ title: `Lane not found · ${SITE_NAME}` }, { name: "robots", content: "noindex" }];
  const { origin, from, to, estimate: e } = loaderData;
  const url = `${origin}/lanes/${laneSlug(from, to)}`;
  const best = e.results[0];
  const road = e.results.find((r) => r.mode === "road")!;
  const title = `${from.name} to ${to.name} freight CO₂: road vs rail vs air`;
  const description = `Shipping ${e.weightTonnes} t from ${from.name} to ${to.name} emits ${formatKg(road.kgCO2e)} by road and ${formatKg(best.kgCO2e)} by ${best.mode}. Compare all modes.`;
  const question = `How much CO₂ does shipping ${e.weightTonnes} tonnes from ${from.name} to ${to.name} emit?`;
  const answer = e.results.map((r) => `${r.label}: ${formatKg(r.kgCO2e)} over ${r.distanceKm} km`).join("; ");

  return [
    { title: `${title} · ${SITE_NAME}` },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:type", content: "article" },
    { tagName: "link", rel: "canonical", href: url },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Calculator", item: `${origin}/` },
              { "@type": "ListItem", position: 2, name: "Lanes", item: `${origin}/lanes` },
              { "@type": "ListItem", position: 3, name: `${from.name} to ${to.name}`, item: url },
            ],
          },
          {
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: question,
                acceptedAnswer: { "@type": "Answer", text: answer },
              },
            ],
          },
        ],
      },
    },
  ];
}

export default function Lane({ loaderData }: Route.ComponentProps) {
  const { from, to, estimate: e, related } = loaderData;
  return (
    <article>
      <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
        <ol className="flex gap-2">
          <li>
            <Link className="underline" to="/lanes">
              Lanes
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li aria-current="page">
            {from.name} to {to.name}
          </li>
        </ol>
      </nav>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        {from.name} to {to.name}: freight CO₂ emissions
      </h1>
      <p className="mt-2 max-w-2xl text-slate-700">
        Estimate for a full truckload of {e.weightTonnes} t. For another weight,{" "}
        <Link
          className="text-brand-700 underline"
          to={`/?from=${from.slug}&to=${to.slug}&weight=${e.weightTonnes}`}
        >
          open this lane in the calculator
        </Link>
        .
      </p>
      <EstimateView estimate={e} from={from} to={to} />
      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-10">
          <h2 id="related" className="text-lg font-semibold">
            Related lanes
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  to={`/lanes/${r.slug}`}
                  className="inline-block rounded-full border border-slate-300 bg-white px-3 py-1 text-sm hover:border-brand-600"
                >
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
