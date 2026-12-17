import { chromium } from "@playwright/test";

const out = process.argv[2];
const browser = await chromium.launch();
for (const [name, path, width] of [
  ["home", "/?from=bordeaux&to=lille&weight=20", 1280],
  ["home-short", "/?from=amsterdam&to=brussels&weight=20", 1280],
  ["lanes", "/lanes", 1280],
  ["lane-mobile", "/lanes/paris-to-lyon", 390],
  ["developers", "/developers", 1280],
] as const) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(`${process.env.BASE ?? "http://localhost:3456"}${path}`);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
}
await browser.close();
