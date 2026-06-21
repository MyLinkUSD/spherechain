import { runTest } from "./auth";

runTest("Take Screenshots", async (helper) => {
  const { page } = helper;

  // Dashboard - if wallet doesn't exist, go to onboarding first
  await helper.goto("/dashboard");
  await page.waitForTimeout(3000);

  const url = page.url();
  if (url.includes("/onboarding")) {
    // Create wallet
    await page.waitForSelector("textarea", { timeout: 15000 });
    await page.fill("textarea", "The universe speaks in frequencies that only the heart can decode");
    await page.waitForTimeout(500);
    await page.locator("button:has-text('Generate Cipher')").click();
    await page.waitForTimeout(10000);
    const enterBtn = page.locator("button:has-text('Enter Wallet')");
    if (await enterBtn.isVisible({ timeout: 15000 }).catch(() => false)) {
      // Screenshot the completion screen first
      await page.screenshot({ path: "screenshots/onboarding-complete.png", fullPage: true });
      await enterBtn.click();
      await page.waitForTimeout(2000);
    }
  }

  // Dashboard screenshot
  await page.screenshot({ path: "screenshots/dashboard.png", fullPage: true });
  console.log("Dashboard screenshot saved");

  // Send page
  await helper.goto("/send");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "screenshots/send.png", fullPage: true });
  console.log("Send screenshot saved");

  // Receive page
  await helper.goto("/receive");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "screenshots/receive.png", fullPage: true });
  console.log("Receive screenshot saved");

  // Circles page
  await helper.goto("/circles");
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "screenshots/circles.png", fullPage: true });
  console.log("Circles screenshot saved");

  console.log("All screenshots captured!");
}).catch(() => process.exit(1));
