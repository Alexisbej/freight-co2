export const SITE_NAME = "Freight CO₂";

/** Public origin used for canonical URLs, sitemap and JSON-LD. */
export function siteOrigin(request: Request): string {
  return process.env.SITE_URL?.replace(/\/$/, "") ?? new URL(request.url).origin;
}

export const DEFAULT_LANE_WEIGHT_T = 20;

export const formatKg = (kg: number) =>
  kg >= 1000
    ? `${(kg / 1000).toLocaleString("en-GB", { maximumFractionDigits: 2 })} t CO₂e`
    : `${kg.toLocaleString("en-GB", { maximumFractionDigits: 1 })} kg CO₂e`;

export const formatKm = (km: number) => `${km.toLocaleString("en-GB")} km`;
