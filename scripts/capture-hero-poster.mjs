// Captures the home hero's still images from the live 3D scene, so the poster that paints
// first and the 3D that fades in over it match exactly (same GLB, same framing).
//
//   npm run dev            (in another terminal)
//   node scripts/capture-hero-poster.mjs [http://localhost:3000]
//
// Uses your installed Chrome (set CHROME_PATH if it lives elsewhere). Reads the concept
// passcode from .env.local to pass the gate; never prints it.
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.argv[2] ?? "http://localhost:3000";
const pass = readFileSync(join(root, ".env.local"), "utf8").match(/^CONCEPT_PASSCODE=(.*)$/m)?.[1]?.trim();
if (!pass) throw new Error("CONCEPT_PASSCODE missing from .env.local");
const token = createHash("sha256").update("naf-concept-v1|" + pass).digest("hex");

// Phone and desktop framings differ slightly (HeroScene adds margin under 600 px wide).
const shots = [
  { file: "hero-packs-560.webp", viewport: { width: 375, height: 812 }, width: 560, quality: 60 },
  { file: "hero-packs-900.webp", viewport: { width: 1280, height: 820 }, width: 900, quality: 62 },
];

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
try {
  for (const s of shots) {
    const page = await browser.newPage();
    await page.setCookie({ name: "naf_concept_access", value: token, domain: new URL(BASE).hostname, path: "/" });
    await page.setViewport({ ...s.viewport, deviceScaleFactor: 2 });
    await page.goto(BASE + "/en", { waitUntil: "networkidle0" });
    await page.mouse.move(10, 10); // first sign of intent: the hero loads its 3D
    await page.waitForSelector('.hero-stage[data-ready="1"]', { timeout: 60000 });
    // Keep only the canvas, on a transparent page.
    await page.addStyleTag({
      content: `html,body,main,.hero{background:transparent!important}
        .hero::after,.hero-stage::before{display:none!important}
        body{visibility:hidden!important} .hero-canvas,.hero-canvas *{visibility:visible!important}`,
    });
    const canvas = await page.$(".hero-canvas");
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + 2); // rest the mouse: no tilt, no hover
    await new Promise((r) => setTimeout(r, 4000)); // let the intro settle
    const png = await canvas.screenshot({ omitBackground: true });
    const out = join(root, "public", "images", s.file);
    const info = await sharp(png).resize({ width: s.width }).webp({ quality: s.quality, alphaQuality: 60, effort: 6, smartSubsample: true }).toFile(out);
    console.log(s.file, `${info.width}x${info.height}`, Math.round(info.size / 1024) + " KB");
    await page.close();
  }
} finally {
  await browser.close();
}
