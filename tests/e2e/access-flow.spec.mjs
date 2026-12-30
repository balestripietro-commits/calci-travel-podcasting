import { expect, test } from "@playwright/test";
import { lingue, slug } from "./sito.mjs";

test("first access asks for language and later access remembers it", async ({ page }) => {
  test.setTimeout(90_000);
  let localPostRequests = 0;
  page.on("request", (request) => {
    if (request.method() === "POST") localPostRequests += 1;
  });

  await page.goto("./?tappa=1&lang=it", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#email-gate-overlay")).toHaveCount(0);
  await expect(page.locator('form[name="email-demo-gate"]')).toHaveCount(0);
  await expect(page.locator("#onboarding-overlay")).toBeVisible();
  await expect(page.locator("#guide-layer")).toBeHidden();

  await page.locator("#onboarding-language-chips .onboarding-language-option")
    .filter({ hasText: /^IT\s/ })
    .click();
  await page.locator("#onboarding-guide-yes").click();
  await expect(page.locator("#onboarding-overlay")).toBeHidden();
  await expect(page.locator("#guide-layer")).toBeVisible();
  await page.locator("#guide-skip-button").click();
  await expect(page.locator("#guide-layer")).toBeHidden();

  const savedState = await page.evaluate((s) => ({
    onboardingCompleted: localStorage.getItem(`${s}-onboarding-completed`),
    language: localStorage.getItem(`${s}-language`),
    savedValues: Object.values(localStorage),
  }), slug);
  expect(savedState.onboardingCompleted).toBe("true");
  expect(savedState.language).toBe("IT");
  expect(savedState.savedValues.some((value) => value.includes("@"))).toBe(false);
  expect(localPostRequests).toBe(0);

  await page.evaluate(() => window.sessionStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#email-gate-overlay")).toHaveCount(0);
  await expect(page.locator("#onboarding-overlay")).toBeHidden();
  await expect(page.locator("#guide-layer")).toBeHidden();
  await expect(page.locator("html")).toHaveAttribute("lang", "it");
});

test.describe("browser in English", () => {
  test.use({ locale: "en-US" });
  test.skip(!lingue.includes("en"), "Il percorso non è ancora in inglese.");

  test("opens in the remembered available language", async ({ page }) => {
    await page.addInitScript((s) => localStorage.setItem(`${s}-language`, "EN"), slug);
    await page.goto("./", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("#onboarding-title")).toHaveText("Choose your language to start the route");
  });
});

test("the first visit asks whether to take the guide and respects a no", async ({ page }) => {
  await page.goto("/?tappa=2&lang=it", { waitUntil: "domcontentloaded" });
  await page.locator("#onboarding-language-chips .onboarding-language-option").filter({ hasText: /^IT\s/ }).click();
  const yes = page.locator("#onboarding-guide-yes");
  const no = page.locator("#onboarding-guide-no");
  await expect(page.locator("#onboarding-title")).toHaveText("Vuoi una breve guida al sito?");
  await expect(page.locator("#onboarding-language-chips")).toBeHidden();
  await expect(yes).toBeVisible();
  await expect(yes).toBeFocused();
  await no.click();
  await expect(page.locator("#onboarding-overlay")).toBeHidden();
  await expect(page.locator("#guide-layer")).toBeHidden();
  await expect(page.locator("#mini-player")).toBeVisible();
  await expect(page.locator("#detail-number")).toHaveText("2");

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#onboarding-overlay")).toBeHidden();
  await page.locator("#help-button").click();
  await expect(page.locator("#guide-layer")).toBeVisible();
});

test("the opening logo plays above the language chooser, then leaves", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  const splash = page.locator("#tp-splash");
  // Tutto in un colpo solo: su una macchina lenta l'apertura potrebbe finire fra un controllo e l'altro.
  await page.waitForFunction(() => {
    const chooser = document.getElementById("onboarding-overlay");
    const inFront = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("#tp-splash");
    if (!inFront || !chooser || chooser.classList.contains("is-hidden")) return false;
    inFront.click(); // un tocco la salta
    return true;
  }, null, { polling: "raf", timeout: 10_000 });
  await expect(splash).toHaveCount(0);
  await page.locator("#onboarding-language-chips .onboarding-language-option").first().click();
  await expect(page.locator("#onboarding-guide-choice")).toBeVisible();

  // C'è a ogni apertura, anche subito dopo.
  await page.reload({ waitUntil: "commit" });
  await expect(splash).toBeVisible();
  await splash.evaluate((s) => s.click());
  await expect(splash).toHaveCount(0);
});
