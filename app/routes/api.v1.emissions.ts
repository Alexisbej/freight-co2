import type { Route } from "./+types/api.v1.emissions";
import { getCity } from "~/lib/cities";
import { estimate, MODES, parseQuery } from "~/lib/emissions";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

/** GET /api/v1/emissions?from=paris&to=lyon&weight=20 */
export function loader({ request }: Route.LoaderArgs) {
  const parsed = parseQuery(new URL(request.url).searchParams, getCity);
  if (!parsed.ok) {
    return Response.json(
      { error: { code: "invalid_request", message: "Some parameters are invalid.", fields: parsed.errors } },
      { status: 400, headers: CORS },
    );
  }
  const e = estimate(parsed.from, parsed.to, parsed.weightTonnes);
  return Response.json(
    {
      ...e,
      unit: "kg CO2e",
      methodology: {
        scope: "well-to-wheel",
        factors_g_per_tonne_km: Object.fromEntries(MODES.map((m) => [m.id, m.gPerTonneKm])),
        note: "Approximate defaults in the range of the GLEC Framework; not a certified report.",
      },
    },
    { headers: { ...CORS, "Cache-Control": "public, max-age=3600" } },
  );
}

export function action({ request }: Route.ActionArgs) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  return Response.json(
    { error: { code: "method_not_allowed", message: "Use GET." } },
    { status: 405, headers: { ...CORS, Allow: "GET, OPTIONS" } },
  );
}
