// Captures the README screenshots against a running, seeded stack.
//   API:  DATABASE_URL=file:./demo.db npm run seed -w apps/api && node apps/api/dist/main.js
//   Web:  npm run build -w apps/web && npm run start -w apps/web
//   Then: node scripts/screenshots.mjs
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const WEB = process.env.WEB_URL ?? "http://localhost:3000";
const OUT = "docs/screenshots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const settle = (ms = 1400) => page.waitForTimeout(ms);
const shot = (name, opts = {}) => page.screenshot({ path: `${OUT}/${name}.png`, ...opts });

async function login(email) {
  await page.goto(WEB + "/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("Password123");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL(WEB + "/");
}

// 1. Login (signed out)
await page.goto(WEB + "/login");
await settle();
await shot("01-login");

// 2. Events dashboard as the demo user
await login("user@eventhub.dev");
await page.getByText("Blue Note Jazz Night").waitFor();
await settle(1800);
await shot("02-events", { fullPage: true });

// 3. Search & filter: concerts only
await page.getByLabel("Category").selectOption("concert");
await page.getByRole("button", { name: "Search" }).click();
await settle(1200);
await shot("03-events-filtered");
await page.getByRole("button", { name: "Clear" }).click();
await settle(1000);

// 4. Booking modal with the ticket stepper
await page.getByRole("button", { name: "Book tickets" }).first().click();
await settle(900);
await page.getByRole("button", { name: "Increase tickets" }).click();
await shot("04-booking-modal");

// 4b. Validation state
await page.getByLabel("Number of tickets").fill("0");
await settle(300);
await shot("05-booking-validation");
await page.keyboard.press("Escape");
await page.getByRole("button", { name: "Cancel" }).click();

// 5. My bookings
await page.getByRole("link", { name: "My Bookings" }).click();
await page.getByText("Hamlet").waitFor();
await settle(1400);
await shot("06-my-bookings");

// 6. Admin
await page.getByRole("button", { name: "Log out" }).click();
await login("admin@eventhub.dev");
await page.getByRole("link", { name: "Admin" }).click();
await page.getByText("Create event").waitFor();
await settle(1400);
await shot("07-admin");

await browser.close();
console.log("screenshots written to", OUT);
