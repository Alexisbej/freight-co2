export type City = {
  slug: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
};

export const CITIES: readonly City[] = [
  { slug: "amsterdam", name: "Amsterdam", country: "NL", lat: 52.3676, lng: 4.9041 },
  { slug: "antwerp", name: "Antwerp", country: "BE", lat: 51.2194, lng: 4.4025 },
  { slug: "barcelona", name: "Barcelona", country: "ES", lat: 41.3874, lng: 2.1686 },
  { slug: "berlin", name: "Berlin", country: "DE", lat: 52.52, lng: 13.405 },
  { slug: "bordeaux", name: "Bordeaux", country: "FR", lat: 44.8378, lng: -0.5792 },
  { slug: "brussels", name: "Brussels", country: "BE", lat: 50.8503, lng: 4.3517 },
  { slug: "hamburg", name: "Hamburg", country: "DE", lat: 53.5511, lng: 9.9937 },
  { slug: "lille", name: "Lille", country: "FR", lat: 50.6292, lng: 3.0573 },
  { slug: "lyon", name: "Lyon", country: "FR", lat: 45.764, lng: 4.8357 },
  { slug: "madrid", name: "Madrid", country: "ES", lat: 40.4168, lng: -3.7038 },
  { slug: "marseille", name: "Marseille", country: "FR", lat: 43.2965, lng: 5.3698 },
  { slug: "milan", name: "Milan", country: "IT", lat: 45.4642, lng: 9.19 },
  { slug: "munich", name: "Munich", country: "DE", lat: 48.1351, lng: 11.582 },
  { slug: "paris", name: "Paris", country: "FR", lat: 48.8566, lng: 2.3522 },
  { slug: "rotterdam", name: "Rotterdam", country: "NL", lat: 51.9244, lng: 4.4777 },
  { slug: "warsaw", name: "Warsaw", country: "PL", lat: 52.2297, lng: 21.0122 },
];

const BY_SLUG = new Map(CITIES.map((c) => [c.slug, c]));

export function getCity(slug: string | null | undefined): City | undefined {
  return slug ? BY_SLUG.get(slug.toLowerCase()) : undefined;
}

/** "paris-to-lyon" → [Paris, Lyon], or null when the slug is not a known lane. */
export function parseLaneSlug(slug: string): [City, City] | null {
  const match = /^([a-z]+)-to-([a-z]+)$/.exec(slug.toLowerCase());
  if (!match) return null;
  const from = getCity(match[1]);
  const to = getCity(match[2]);
  if (!from || !to || from.slug === to.slug) return null;
  return [from, to];
}

export function laneSlug(from: City, to: City): string {
  return `${from.slug}-to-${to.slug}`;
}

/** Lanes we link to from the index page and list in the sitemap. */
export const FEATURED_LANES: readonly [string, string][] = [
  ["paris", "lyon"],
  ["paris", "milan"],
  ["rotterdam", "munich"],
  ["hamburg", "warsaw"],
  ["madrid", "barcelona"],
  ["antwerp", "paris"],
  ["bordeaux", "madrid"],
  ["lille", "berlin"],
  ["marseille", "milan"],
  ["amsterdam", "brussels"],
  ["berlin", "warsaw"],
  ["lyon", "barcelona"],
];
