/**
 * Landing-page screenshots taken from the real app, not drawn by hand.
 *
 * Runs the guest page (/e/<slug>) and the live wall against a running dev
 * server, answers its API calls with a sample event (see fixtures.mjs) and
 * serves the photos from a local folder, then saves the screenshots to
 * public/landing/ as WebP (phone shots at 780px wide).
 *
 *   npm run dev                      # in another terminal
 *   node scripts/landing-shots/capture.mjs scripts/landing-shots/photos [base-url]
 *
 * The photo folder holds JPEGs you have the rights to use (the landing page
 * is public). They are assigned in file-name order. scripts/landing-shots/photos
 * holds openly licensed Wikimedia Commons photos picked with Hallmark
 * (credits.json; the landing footer credits them).
 */
import { readdirSync, readFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

import { EVENTS } from "./fixtures.mjs";

const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const sharp = require("sharp");

/** Saves a PNG screenshot buffer as WebP, scaled down to `width` if given. */
async function saveWebp(png, name, width) {
  let img = sharp(png);
  if (width) img = img.resize({ width });
  await img.webp({ quality: 82 }).toFile(join(out, `${name}.webp`));
  console.log("saved", `public/landing/${name}.webp`);
}

const [, , photoDir, base = "http://localhost:3000"] = process.argv;
if (!photoDir) {
  console.error("usage: node scripts/landing-shots/capture.mjs <photo-folder> [base-url]");
  process.exit(1);
}
const photos = readdirSync(photoDir).filter((f) => /\.jpe?g$/i.test(f)).sort().map((f) => readFileSync(join(photoDir, f)));
if (photos.length === 0) throw new Error(`no JPEG files in ${photoDir}`);
const out = resolve("public/landing");
mkdirSync(out, { recursive: true });

/** The dev server's own overlay is not part of the product. */
const HIDE_DEV_UI = "nextjs-portal{display:none!important}";

const json = (route, body) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });

/** Answers every API call of the guest page and live wall for one sample event. */
async function mock(page, fx) {
  const photoFor = (fileId) => photos[Number(fileId.replace(/\D/g, "")) % photos.length];
  await page.route(/lh3\.googleusercontent\.com\/d\/([^=]+)/, (route) =>
    route.fulfill({ status: 200, contentType: "image/jpeg", body: photoFor(route.request().url().match(/\/d\/([^=]+)/)[1]) }),
  );
  await page.route(/\/api\/drive\/thumb\/([^?]+)/, (route) =>
    route.fulfill({ status: 200, contentType: "image/jpeg", body: photoFor(route.request().url().match(/thumb\/([^?]+)/)[1]) }),
  );
  await page.route(/\/api\/events\/[^/?]+(\/[^?]*)?(\?.*)?$/, (route) => {
    const url = new URL(route.request().url());
    const tail = url.pathname.split("/").slice(4).join("/");
    if (tail === "") return json(route, { event: fx.event });
    if (tail === "media") return json(route, { items: url.searchParams.get("since") ? [] : fx.media, nextCursor: null });
    if (tail === "guestbook") return json(route, { items: url.searchParams.get("since") ? [] : fx.guestbook });
    if (tail === "leaderboard") return json(route, fx.leaderboard);
    if (tail === "hearts") return json(route, { hearts: [], cursor: new Date().toISOString() });
    return json(route, {});
  });
  await page.route(/va\.vercel-scripts\.com|\/_vercel\//, (route) => route.abort());
}

const browser = await chromium.launch();
for (const fx of EVENTS) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"], deviceScaleFactor: 3 });
  await ctx.addInitScript((name) => localStorage.setItem("eqr:guest-name", name), fx.guestName);
  const page = await ctx.newPage();
  await mock(page, fx);
  await page.goto(`${base}/e/${fx.event.slug}`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: HIDE_DEV_UI });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200);
  for (const shot of fx.shots) {
    if (shot.tab) {
      await page.getByRole("button", { name: shot.tab, exact: true }).last().click();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1200);
    }
    await saveWebp(await page.screenshot({ type: "png" }), shot.name, 780);
  }
  await ctx.close();
}

// Live wall on a venue screen.
const wall = EVENTS[0];
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 });
const page = await ctx.newPage();
await mock(page, wall);
await page.goto(`${base}/e/${wall.event.slug}/live`, { waitUntil: "networkidle" });
await page.addStyleTag({ content: HIDE_DEV_UI });
await page.waitForTimeout(2500);
await saveWebp(await page.screenshot({ type: "png" }), "live-wall");
await browser.close();
