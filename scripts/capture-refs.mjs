import { chromium } from "playwright";
import { mkdirSync } from "fs";
const out = new URL("../docs/design-refs/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
async function shoot(url, name) {
  for (const [w, label] of [[1440, "desktop"], [390, "mobile"]]) {
    const page = await browser.newPage({ viewport: { width: w, height: label === "desktop" ? 900 : 844 }, deviceScaleFactor: 1 });
    page.setDefaultTimeout(90000);
    try {
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
      await page.waitForTimeout(5000);
      await page.keyboard.press("Escape").catch(()=>{});
      await page.screenshot({ path: `${out}${name}-${label}-top.png`, fullPage: false });
      await page.evaluate(() => window.scrollBy(0, 1100));
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${out}${name}-${label}-mid.png`, fullPage: false });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${out}${name}-${label}-bottom.png`, fullPage: false });
      console.log("ok", name, label);
    } catch (e) { console.log("fail", name, label, e.message); }
    await page.close();
  }
}
await shoot("https://ranbirsingh.dev", "portfolio");
await shoot("https://rtoshield.tech", "rtoshield");
await shoot("https://rto-shield-teal.vercel.app", "rtoshield-vercel");
await browser.close();
