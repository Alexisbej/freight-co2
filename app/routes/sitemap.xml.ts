import type { Route } from "./+types/sitemap.xml";
import { FEATURED_LANES } from "~/lib/cities";
import { siteOrigin } from "~/lib/site";

export function loader({ request }: Route.LoaderArgs) {
  const origin = siteOrigin(request);
  const paths = ["/", "/lanes", "/developers", ...FEATURED_LANES.map(([a, b]) => `/lanes/${a}-to-${b}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join("\n")}
</urlset>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
