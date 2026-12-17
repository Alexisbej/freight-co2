# Freight CO₂

[![CI](https://github.com/Alexisbej/freight-co2/actions/workflows/ci.yml/badge.svg)](https://github.com/Alexisbej/freight-co2/actions/workflows/ci.yml)

Compare the CO₂e of a freight shipment by road, rail and air between European cities. Each lane has its own indexable page, and the same numbers come from a small REST API.

I built this demo to practise the stack of a Product Engineer (Web) role: React Router with server-side rendering, Radix UI, Tailwind, Recharts, Mapbox, Vitest and Playwright.

| Page | What it shows |
| --- | --- |
| `/` | Calculator. A GET form, so each result lives in the URL, is server-rendered and works before JavaScript loads. |
| `/lanes` | 12 major European lanes: a Recharts road-vs-rail chart, then the full table, sorted by the CO₂e saved. |
| `/lanes/paris-to-lyon` | SEO landing page per lane: title, description, canonical URL, Open Graph, JSON-LD (`BreadcrumbList` + `FAQPage`), related-lane links. Unknown lanes return a real 404. |
| `/developers` | API docs: try-it console, curl / JavaScript / Python snippets, parameters, plans and limits. |
| `/api/v1/emissions` | JSON endpoint. It returns `400` with field-level errors on bad input and sets CORS and cache headers. |
| `/sitemap.xml`, `/robots.txt` | Generated from the lane list. |

## Quality

- **Lighthouse (mobile, local production build)**: 100 in performance, accessibility, best practices and SEO; LCP 0.8 s, CLS 0.
- **Accessibility**: axe-core runs in Playwright against WCAG 2.1 A/AA on every page, on desktop and mobile. Charts are hidden from assistive tech because text or a table carries the same numbers. Forms use labels, `aria-invalid` and `aria-describedby`. There is a skip link and a visible focus ring.
- **Tests**: 18 Vitest unit tests on the emission engine and input validation, and 24 Playwright runs covering the user journey, SEO tags, the 404, the API and accessibility.
- **Result screen**: the answer comes first (which mode to pick, the saving, a car-km equivalent). Modes are compared with a unit chart (one square = the same CO₂e for every mode), so rail stays visible next to air. On a linear bar chart, air flattened everything else.
- **Map, progressively enhanced**: a real Europe base map, built once by `npm run build:map` (d3-geo, Lambert equal-area) and served as a cached static SVG, plus a route overlay drawn on the server and zoomed to the lane. With a Mapbox token, an interactive Mapbox map replaces it after hydration, in its own chunk (`*.client.tsx`).

## Run it

```bash
npm install
cp .env.example .env   # optional: add VITE_MAPBOX_TOKEN for the interactive map
npm run dev
```

```bash
npm run check          # typecheck + unit tests + e2e (first run: npx playwright install chromium)
```

`SITE_URL` sets the origin used in canonical URLs and the sitemap when the app runs behind a proxy.

## Methodology

`distance = great-circle × detour factor (+ fixed extra km for air)` and `CO₂e = tonnes × distance × g CO₂e per tonne-km`.

| Mode | g CO₂e / t·km | Detour factor |
| --- | --- | --- |
| Rail (electric freight) | 18 | 1.25 |
| Road (40 t truck) | 75 | 1.2 |
| Air freight | 600 | 1.0 + 95 km |

These are approximate well-to-wheel defaults in the range of the [GLEC Framework](https://www.smartfreightcentre.org/en/our-programs/emissions-accounting/global-logistics-emissions-council/). They are good enough to compare modes, not for a certified carbon report.

## How I built it with AI

I built this with Claude Code as a coding agent, the way I work day to day. My part was to set the scope and the architecture (SSR first, URL as state, a client-only map chunk), then review every change. The automated checks are the safety net: types, unit tests, end-to-end tests, axe and Lighthouse. axe caught two real accessibility issues in generated code: the Recharts SVG was focusable inside an `aria-hidden` region, and code blocks scrolled without being reachable by keyboard. Both are fixed and the tests now guard them.

## Structure

```
app/
  lib/            emission engine, city data, validation (pure, unit-tested)
  components/     CalculatorForm (Radix Select, swap), InsightBanner, ModeComparison (unit chart), LanesChart (Recharts), RouteMap (SVG → Mapbox)
  routes/         home, lanes, lane, developers, api.v1.emissions, sitemap.xml, robots.txt
tests/e2e/        Playwright journeys + axe accessibility checks
scripts/         build-map.ts: generates public/europe.svg and the city coordinates
```
