import { lazy, Suspense, useEffect, useState } from "react";
import { CITIES, type City } from "~/lib/cities";
import { CITY_XY, MAP_SIZE } from "~/lib/europe-map.generated";
import { formatKm } from "~/lib/site";

const MapboxRouteMap = lazy(() => import("./MapboxRouteMap.client"));

type Props = { from: City; to: City; distanceKm: number };

/**
 * Server-rendered SVG map (static Europe base + route overlay), zoomed on the lane.
 * Upgraded to an interactive Mapbox map after hydration when VITE_MAPBOX_TOKEN is set.
 */
export function RouteMap({ from, to, distanceKm }: Props) {
  const token = import.meta.env.VITE_MAPBOX_TOKEN as string | undefined;
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const fallback = <StaticRouteMap from={from} to={to} distanceKm={distanceKm} />;
  return (
    <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#e3edf4]">
      {hydrated && token ? (
        <Suspense fallback={fallback}>
          <MapboxRouteMap from={from} to={to} token={token} />
        </Suspense>
      ) : (
        fallback
      )}
      <figcaption className="sr-only">
        Map of the route from {from.name} to {to.name}, {formatKm(distanceKm)} as the crow flies.
      </figcaption>
    </figure>
  );
}

const ASPECT = 4 / 3;
const MIN_W = 320;

/** A 4:3 window around both cities, with padding, kept inside the base map. */
function frame(a: readonly [number, number], b: readonly [number, number]) {
  let w = Math.max(Math.abs(a[0] - b[0]) * 1.7, MIN_W);
  let h = Math.max(Math.abs(a[1] - b[1]) * 1.9, w / ASPECT);
  w = Math.max(w, h * ASPECT);
  w = Math.min(w, MAP_SIZE.width);
  h = Math.min(w / ASPECT, MAP_SIZE.height);
  const cx = (a[0] + b[0]) / 2;
  const cy = (a[1] + b[1]) / 2;
  const x = Math.min(Math.max(cx - w / 2, 0), MAP_SIZE.width - w);
  const y = Math.min(Math.max(cy - h / 2, 0), MAP_SIZE.height - h);
  return { x, y, w, h };
}

function StaticRouteMap({ from, to, distanceKm }: Props) {
  const a = CITY_XY[from.slug];
  const b = CITY_XY[to.slug];
  const view = frame(a, b);
  // The map card is ~380 px wide at 4:3: scale strokes and labels so they keep the same on-screen size at any zoom.
  const k = view.w / 380;

  // Gentle arc: control point pushed perpendicular to the segment.
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const bend = len * 0.18;
  const c: [number, number] = [mx + (-dy / len) * bend, my + (dx / len) * bend];
  const mid: [number, number] = [0.25 * a[0] + 0.5 * c[0] + 0.25 * b[0], 0.25 * a[1] + 0.5 * c[1] + 0.25 * b[1]];

  const label = (city: City, p: readonly [number, number]) => {
    const right = p[0] < view.x + view.w * 0.75;
    return (
      <text
        x={p[0] + (right ? 14 : -14) * k}
        y={p[1] + 5 * k}
        textAnchor={right ? "start" : "end"}
        fontSize={15 * k}
        fontWeight={600}
        fill="#0f172a"
        stroke="#ffffff"
        strokeWidth={4 * k}
        paintOrder="stroke"
      >
        {city.name}
      </text>
    );
  };

  return (
    <svg
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      preserveAspectRatio="xMidYMid meet"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <image href="/europe.svg" x={0} y={0} width={MAP_SIZE.width} height={MAP_SIZE.height} />
      {CITIES.filter((cty) => cty.slug !== from.slug && cty.slug !== to.slug).map((cty) => {
        const p = CITY_XY[cty.slug];
        return <circle key={cty.slug} cx={p[0]} cy={p[1]} r={2.5 * k} fill="#94a3b8" />;
      })}
      <path
        d={`M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}`}
        fill="none"
        stroke="#047857"
        strokeWidth={3 * k}
        strokeLinecap="round"
        strokeDasharray={`${8 * k} ${6 * k}`}
      />
      {[a, b].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={7 * k} fill="#047857" stroke="#fff" strokeWidth={3 * k} />
      ))}
      {label(from, a)}
      {label(to, b)}
      <g transform={`translate(${mid[0]} ${mid[1]})`}>
        <rect x={-38 * k} y={-13 * k} width={76 * k} height={26 * k} rx={13 * k} fill="#ffffff" stroke="#cbd5e1" strokeWidth={k} />
        <text textAnchor="middle" y={5 * k} fontSize={13 * k} fontWeight={600} fill="#065f46">
          {formatKm(distanceKm)}
        </text>
      </g>
    </svg>
  );
}
