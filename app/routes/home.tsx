import { Link } from "react-router";
import type { Route } from "./+types/home";
import { CalculatorForm } from "~/components/CalculatorForm";
import { EstimateView } from "~/components/EstimateView";
import { getCity } from "~/lib/cities";
import { estimate, parseQuery } from "~/lib/emissions";
import { SITE_NAME, siteOrigin } from "~/lib/site";

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const values = {
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
    weight: url.searchParams.get("weight") ?? undefined,
  };
  const origin = siteOrigin(request);
  const submitted = url.searchParams.size > 0;
  if (!submitted) return { origin, values, result: null, errors: {} };

  const parsed = parseQuery(url.searchParams, getCity);
  if (!parsed.ok) return { origin, values, result: null, errors: parsed.errors };
  return {
    origin,
    values,
    errors: {},
    result: {
      from: parsed.from,
      to: parsed.to,
      estimate: estimate(parsed.from, parsed.to, parsed.weightTonnes),
    },
  };
}

export function meta({ loaderData }: Route.MetaArgs) {
  const title = `${SITE_NAME}: compare freight emissions by road, rail and air`;
  const description =
    "Estimate the CO₂e emissions of a freight shipment between European cities and compare road, rail and air in one click.";
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    // Results pages are user-specific: keep only the bare calculator in the index.
    { tagName: "link", rel: "canonical", href: `${loaderData.origin}/` },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: SITE_NAME,
        url: `${loaderData.origin}/`,
        applicationCategory: "BusinessApplication",
        description,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      },
    },
  ];
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { values, errors, result } = loaderData;
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        How much CO₂ does your shipment emit?
      </h1>
      <p className="mt-2 max-w-2xl text-slate-700">
        Pick a lane and a weight to compare road, rail and air freight. Every result has its own URL, so
        you can share it.
      </p>
      <div className="mt-6">
        <CalculatorForm key={`${values.from}-${values.to}`} values={values} errors={errors} />
      </div>
      {result ? (
        <>
          <EstimateView estimate={result.estimate} from={result.from} to={result.to} showLaneLink />
        </>
      ) : (
        <p className="mt-8 text-slate-700">
          Not sure where to start? Browse the{" "}
          <Link className="text-brand-700 underline" to="/lanes">
            popular European lanes
          </Link>
          .
        </p>
      )}
    </>
  );
}
