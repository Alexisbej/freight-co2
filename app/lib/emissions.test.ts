import { describe, expect, it } from "vitest";
import { getCity, parseLaneSlug } from "./cities";
import { estimate, greatCircleKm, parseQuery } from "./emissions";

const paris = getCity("paris")!;
const lyon = getCity("lyon")!;

describe("greatCircleKm", () => {
  it("matches the known Paris–Lyon distance (~392 km)", () => {
    expect(greatCircleKm(paris, lyon)).toBeGreaterThan(385);
    expect(greatCircleKm(paris, lyon)).toBeLessThan(400);
  });

  it("is symmetric and zero for the same point", () => {
    expect(greatCircleKm(paris, lyon)).toBeCloseTo(greatCircleKm(lyon, paris), 6);
    expect(greatCircleKm(paris, paris)).toBe(0);
  });
});

describe("estimate", () => {
  it("ranks modes from cleanest to dirtiest", () => {
    const { results } = estimate(paris, lyon, 20);
    expect(results.map((r) => r.mode)).toEqual(["rail", "road", "air"]);
  });

  it("scales linearly with weight", () => {
    const one = estimate(paris, lyon, 1).results.find((r) => r.mode === "road")!;
    const ten = estimate(paris, lyon, 10).results.find((r) => r.mode === "road")!;
    expect(ten.kgCO2e).toBeCloseTo(one.kgCO2e * 10, 0);
  });

  it("reports the saving of the cleanest mode against road", () => {
    const e = estimate(paris, lyon, 20);
    const road = e.results.find((r) => r.mode === "road")!;
    expect(e.bestSavingVsRoadKg).toBeCloseTo(road.kgCO2e - e.results[0].kgCO2e, 1);
  });

  it("rejects a non-positive weight", () => {
    expect(() => estimate(paris, lyon, 0)).toThrow(RangeError);
  });
});

describe("parseQuery", () => {
  const parse = (q: string) => parseQuery(new URLSearchParams(q), getCity);

  it("accepts a valid query", () => {
    const r = parse("from=paris&to=lyon&weight=12.5");
    expect(r.ok && r.weightTonnes).toBe(12.5);
  });

  it.each([
    ["from=atlantis&to=lyon&weight=1", "from"],
    ["from=paris&to=paris&weight=1", "to"],
    ["from=paris&to=lyon&weight=", "weight"],
    ["from=paris&to=lyon&weight=-3", "weight"],
    ["from=paris&to=lyon&weight=abc", "weight"],
    ["from=paris&to=lyon&weight=5000", "weight"],
  ])("rejects %s on %s", (q, field) => {
    const r = parse(q);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.errors[field]).toBeTruthy();
  });
});

describe("parseLaneSlug", () => {
  it("parses a known lane", () => {
    expect(parseLaneSlug("paris-to-lyon")?.map((c) => c.slug)).toEqual(["paris", "lyon"]);
  });

  it.each(["paris-lyon", "paris-to-paris", "paris-to-atlantis", "PARIS-to-LYON-x"])(
    "rejects %s",
    (slug) => expect(parseLaneSlug(slug)).toBeNull(),
  );
});
