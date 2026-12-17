import type { City } from "./cities";

export type ModeId = "road" | "rail" | "air";

export type Mode = {
  id: ModeId;
  label: string;
  /** Well-to-wheel intensity, grams CO₂e per tonne-km. Approximate European defaults. */
  gPerTonneKm: number;
  /** Ratio between the real network distance and the great-circle distance. */
  detourFactor: number;
  /** Fixed extra distance (km), e.g. take-off, landing and holding patterns for air. */
  extraKm: number;
};

/**
 * Approximate defaults in the range of the GLEC Framework v3 for Europe.
 * Good enough for a comparison demo, not for a certified carbon report.
 */
export const MODES: readonly Mode[] = [
  { id: "road", label: "Road (40 t truck)", gPerTonneKm: 75, detourFactor: 1.2, extraKm: 0 },
  { id: "rail", label: "Rail (electric freight)", gPerTonneKm: 18, detourFactor: 1.25, extraKm: 0 },
  { id: "air", label: "Air freight", gPerTonneKm: 600, detourFactor: 1, extraKm: 95 },
];

const EARTH_RADIUS_KM = 6371;

export function greatCircleKm(a: Pick<City, "lat" | "lng">, b: Pick<City, "lat" | "lng">): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export type ModeResult = {
  mode: ModeId;
  label: string;
  distanceKm: number;
  kgCO2e: number;
};

export type Estimate = {
  from: string;
  to: string;
  weightTonnes: number;
  greatCircleKm: number;
  results: ModeResult[];
  /** Saving of the cleanest mode against road, in kg CO₂e. */
  bestSavingVsRoadKg: number;
};

const round = (n: number, digits = 1) => Math.round(n * 10 ** digits) / 10 ** digits;

export function estimate(from: City, to: City, weightTonnes: number): Estimate {
  if (!(weightTonnes > 0)) throw new RangeError("weightTonnes must be greater than 0");
  const gc = greatCircleKm(from, to);
  const results = MODES.map((m) => {
    const distanceKm = gc * m.detourFactor + m.extraKm;
    return {
      mode: m.id,
      label: m.label,
      distanceKm: Math.round(distanceKm),
      kgCO2e: round((weightTonnes * distanceKm * m.gPerTonneKm) / 1000),
    };
  }).sort((a, b) => a.kgCO2e - b.kgCO2e);

  const road = results.find((r) => r.mode === "road")!;
  return {
    from: from.slug,
    to: to.slug,
    weightTonnes,
    greatCircleKm: Math.round(gc),
    results,
    bestSavingVsRoadKg: round(road.kgCO2e - results[0].kgCO2e),
  };
}

export const MAX_WEIGHT_TONNES = 1000;

export type ParsedQuery =
  | { ok: true; from: City; to: City; weightTonnes: number }
  | { ok: false; errors: Record<string, string> };

/** Validates `from`, `to` and `weight` (tonnes) from a URL query, for both the UI and the API. */
export function parseQuery(
  params: URLSearchParams,
  getCity: (slug: string | null) => City | undefined,
): ParsedQuery {
  const errors: Record<string, string> = {};
  const from = getCity(params.get("from"));
  const to = getCity(params.get("to"));
  const weightRaw = params.get("weight") ?? "";
  const weightTonnes = Number(weightRaw);

  if (!from) errors.from = "Choose a known origin city.";
  if (!to) errors.to = "Choose a known destination city.";
  if (from && to && from.slug === to.slug) errors.to = "Destination must differ from origin.";
  if (weightRaw.trim() === "" || !Number.isFinite(weightTonnes) || weightTonnes <= 0) {
    errors.weight = "Enter a weight greater than 0.";
  } else if (weightTonnes > MAX_WEIGHT_TONNES) {
    errors.weight = `Weight must be ${MAX_WEIGHT_TONNES} t or less.`;
  }

  if (Object.keys(errors).length > 0 || !from || !to) return { ok: false, errors };
  return { ok: true, from, to, weightTonnes };
}
