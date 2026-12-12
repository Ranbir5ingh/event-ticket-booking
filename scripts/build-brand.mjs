/**
 * Rasterises the EventHub brand from the SVG source (apps/web/brand/eventhub-mark.svg).
 *   node scripts/build-brand.mjs
 * Outputs: apps/web/public/brand/*.png|svg, apps/web/src/app/{icon.png,apple-icon.png,opengraph-image.png}
 */
import { chromium } from "playwright";
import { readFileSync, mkdirSync, copyFileSync } from "node:fs";

const svg = readFileSync("apps/web/brand/eventhub-mark.svg", "utf8");
const PUB = "apps/web/public/brand";
const APP = "apps/web/src/app";
mkdirSync(PUB, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage();

async function png(html, w, h, out, transparent = true) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;background:${transparent ? "transparent" : "#FAF6EE"}">${html}</body></html>`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: out, omitBackground: transparent, clip: { x: 0, y: 0, width: w, height: h } });
}
const mark = (s) => `<div style="width:${s}px;height:${s}px">${svg.replace(/width="512" height="512"/, 'width="100%" height="100%"')}</div>`;

for (const s of [512, 192, 32]) await png(mark(s), s, s, `${PUB}/logo-${s}.png`);
copyFileSync("apps/web/brand/eventhub-mark.svg", `${PUB}/logo.svg`);
copyFileSync("apps/web/brand/eventhub-mark.svg", `${APP}/icon.svg`);
copyFileSync(`${PUB}/logo-32.png`, `${APP}/icon.png`);

// App icon (apple-touch): paper tile, mark inset.
await png(`<div style="width:180px;height:180px;background:#FAF6EE;display:grid;place-items:center">${mark(132)}</div>`, 180, 180, `${APP}/apple-icon.png`, false);
// Maskable-friendly 512 tile for the web manifest.
await png(`<div style="width:512px;height:512px;background:#FAF6EE;display:grid;place-items:center">${mark(360)}</div>`, 512, 512, `${PUB}/app-icon-512.png`, false);

// Open Graph card 1200x630.
const og = `
<div style="width:1200px;height:630px;background:#FAF6EE;position:relative;font-family:'Inter Tight','Helvetica Neue',Arial,sans-serif;color:#1B1712;overflow:hidden">
  <div style="position:absolute;inset:28px;border:3px solid #1B1712;box-shadow:10px 10px 0 #1B1712;background:#fff"></div>
  <div style="position:absolute;right:92px;top:130px;transform:rotate(3deg)">${mark(380)}</div>
  <div style="position:absolute;left:84px;top:230px;font-weight:900;font-size:128px;letter-spacing:-5px;line-height:1">Event<span style="background:#FFD02F;padding:0 14px;margin-left:6px;box-shadow:5px 5px 0 #1B1712;border:3px solid #1B1712">Hub</span></div>
  <div style="position:absolute;left:88px;top:420px;font-size:38px;font-weight:700;color:#6B6257">Book the moments that matter.</div>
  <div style="position:absolute;left:88px;top:110px;background:#FF4D8D;color:#fff;border:3px solid #1B1712;box-shadow:6px 6px 0 #1B1712;padding:12px 22px;font-family:ui-monospace,Menlo,monospace;font-weight:800;letter-spacing:4px;font-size:22px;transform:rotate(-3deg)">SEATS GO FAST</div>
</div>`;
await png(og, 1200, 630, `${APP}/opengraph-image.png`, false);
await browser.close();
console.log("brand built");
