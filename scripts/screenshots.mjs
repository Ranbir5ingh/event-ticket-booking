import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const WEB = process.env.WEB_URL ?? "http://localhost:3000";
const OUT = process.env.SHOT_DIR ?? "docs/screenshots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
async function capture(viewport, suffix) {
  const mobile = viewport.width < 768;
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1 });
  const page = await ctx.newPage();
  const settle = (ms = 1200) => page.waitForTimeout(ms);
  const shot = (name) => page.screenshot({ path: `${OUT}/${name}${suffix}.png` });

  /** On phones the links live in the menu sheet. */
  async function openMenu() {
    if (mobile) { await page.getByRole("button", { name: "Open menu" }).click(); await settle(450); }
  }
  async function goTo(name) {
    await openMenu();
    await page.getByRole("link", { name, exact: true }).filter({ visible: true }).first().click();
  }
  async function logout() {
    await openMenu();
    await page.getByRole("button", { name: "Log out" }).filter({ visible: true }).first().click();
  }
  async function login(email) {
    await page.goto(WEB + "/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("Password123");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(WEB + "/");
  }

  await page.goto(WEB + "/"); 
  await page.getByRole("heading", { name: "Blue Note Jazz Night" }).waitFor();
  await settle(2200); await shot("00-home");
  await page.goto(WEB + "/login"); await settle(1400); await shot("01-login");
  await login("user@eventhub.dev");
  await page.getByRole("heading", { name: "Event Hub" }).waitFor();
  await page.getByRole("heading", { name: "Blue Note Jazz Night" }).waitFor();
  await settle(2000); await shot("02-events");
  if (mobile) { await settle(3800); await openMenu(); await shot("08-menu"); await page.getByRole("button", { name: "Close menu" }).click(); await settle(400); }
  await page.getByLabel("Category").selectOption("concert");
  await page.getByRole("button", { name: "Search" }).click(); await settle(1000); await shot("03-events-filtered");
  await page.getByRole("button", { name: "Clear" }).first().click(); await settle(800);
  await page.getByRole("button", { name: "Book tickets" }).first().click(); await settle(800);
  await page.getByRole("button", { name: "Increase tickets" }).click(); await shot("04-booking-modal");
  await page.getByLabel("Number of tickets").fill("0"); await settle(300); await shot("05-booking-validation");
  await page.getByRole("button", { name: "Cancel" }).click();
  await goTo("My Bookings");
  await page.getByRole("heading", { name: "Hamlet — a modern retelling" }).waitFor();
  await settle(1200); await shot("06-my-bookings");
  await logout();
  await login("admin@eventhub.dev");
  await goTo("Admin");
  await page.getByText("Create event").waitFor(); await settle(1200); await shot("07-admin");
  await ctx.close();
  console.log("done", suffix || "desktop");
}

await capture({ width: 1440, height: 900 }, "");
await capture({ width: 390, height: 844 }, "-mobile");
await browser.close();
