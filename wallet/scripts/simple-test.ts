import { chromium } from "playwright";

async function main() {
  console.log("Launching browser...");
  const browser = await chromium.launch();
  console.log("Browser launched");
  
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const url = process.env.APP_URL || "http://localhost:4173";
  console.log("Navigating to", url);
  
  await page.goto(url, { waitUntil: "networkidle" });
  console.log("Page loaded, URL:", page.url());
  console.log("Title:", await page.title());
  
  await page.screenshot({ path: "screenshots/landing.png", fullPage: true });
  console.log("Landing screenshot saved");
  
  // Try going to login
  await page.goto(`${url}/login`, { waitUntil: "networkidle" });
  console.log("Login page URL:", page.url());
  await page.screenshot({ path: "screenshots/login.png", fullPage: true });
  console.log("Login screenshot saved");
  
  await browser.close();
  console.log("Done!");
}

main().catch((e) => {
  console.error("Error:", e);
  process.exit(1);
});
