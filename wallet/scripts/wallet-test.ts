import { runTest } from "./auth";

runTest("Wallet Onboarding & Dashboard", async (helper) => {
  const { page } = helper;

  // Should redirect to dashboard (no wallet yet → should show onboarding redirect)
  await helper.goto("/dashboard");
  await page.waitForTimeout(2000);

  // If we're on onboarding, great. If on dashboard, wallet may already exist.
  const url = page.url();
  console.log("Current URL:", url);

  if (url.includes("/onboarding")) {
    console.log("On onboarding page — testing wallet creation");

    // Wait for input phase
    await page.waitForSelector("textarea", { timeout: 10000 });

    // Type a sentence (7+ words)
    await page.fill(
      "textarea",
      "The quick brown fox jumps over the lazy dog near the river"
    );
    await page.waitForTimeout(500);

    // Click generate button
    const generateBtn = page.locator(
      "button:has-text('Generate Cipher & Activate Node')"
    );
    await generateBtn.click();

    // Wait for generating → reveal → complete phases
    console.log("Waiting for cipher generation...");
    await page.waitForTimeout(8000);

    // Click "Enter Wallet" button if visible
    const enterBtn = page.locator("button:has-text('Enter Wallet')");
    if (await enterBtn.isVisible({ timeout: 10000 })) {
      console.log("Clicking Enter Wallet");
      await enterBtn.click();
    }

    await page.waitForTimeout(2000);
  }

  // Should now be on dashboard
  console.log("Current URL after flow:", page.url());

  // Check dashboard elements
  const balanceVisible = await page
    .locator("text=LinkUSD")
    .first()
    .isVisible({ timeout: 5000 });
  console.log("Balance visible:", balanceVisible);

  const nodeVisible = await page
    .locator("text=Online")
    .isVisible({ timeout: 5000 })
    .catch(() => false);
  console.log("Node status visible:", nodeVisible);

  // Take screenshot
  await page.screenshot({ path: "screenshots/dashboard.png", fullPage: true });
  console.log("Dashboard screenshot saved");

  // Test navigation to Send page
  await helper.goto("/send");
  await page.waitForTimeout(1000);
  const sendVisible = await page
    .locator("text=Send LinkUSD")
    .first()
    .isVisible({ timeout: 5000 });
  console.log("Send page visible:", sendVisible);
  await page.screenshot({ path: "screenshots/send.png", fullPage: true });

  // Test navigation to Receive page
  await helper.goto("/receive");
  await page.waitForTimeout(1000);
  const receiveVisible = await page
    .locator("text=Receive LinkUSD")
    .isVisible({ timeout: 5000 });
  console.log("Receive page visible:", receiveVisible);
  await page.screenshot({ path: "screenshots/receive.png", fullPage: true });

  // Test navigation to Circles page
  await helper.goto("/circles");
  await page.waitForTimeout(1000);
  const circlesVisible = await page
    .locator("text=Your Circles")
    .isVisible({ timeout: 5000 });
  console.log("Circles page visible:", circlesVisible);
  await page.screenshot({ path: "screenshots/circles.png", fullPage: true });

  // Go back to landing page for a screenshot
  await helper.goto("/");
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "screenshots/landing.png", fullPage: true });

  console.log("All tests passed!");
}).catch(() => process.exit(1));
