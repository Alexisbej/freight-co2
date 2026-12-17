import type { Route } from "./+types/robots.txt";
import { siteOrigin } from "~/lib/site";

export function loader({ request }: Route.LoaderArgs) {
  const body = `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${siteOrigin(request)}/sitemap.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
