import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("lanes", "routes/lanes.tsx"),
  route("lanes/:slug", "routes/lane.tsx"),
  route("developers", "routes/developers.tsx"),
  route("api/v1/emissions", "routes/api.v1.emissions.ts"),
  route("sitemap.xml", "routes/sitemap.xml.ts"),
  route("robots.txt", "routes/robots.txt.ts"),
] satisfies RouteConfig;
