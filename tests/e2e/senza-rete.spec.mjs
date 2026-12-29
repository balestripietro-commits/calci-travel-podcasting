import { expect, test } from "@playwright/test";
import { enterSite, expectAudioPlaying, stopButton } from "./helpers.mjs";
import { numeri } from "./sito.mjs";

test.use({ serviceWorkers: "allow" });

test("the downloaded route opens and plays without a connection", async ({ page, context }, testInfo) => {
  test.skip(!["mobile-chrome", "iphone-safari"].includes(testInfo.project.name), "Si scarica solo sul telefono.");
  test.setTimeout(120_000);
  await enterSite(page);
  const box = page.locator(".tp-scarica");
  await expect(box).toBeVisible({ timeout: 15_000 });
  await expect(box.locator("p")).toContainText(/\d+\sMB/);
  await box.locator("button").click();
  await expect(box).toHaveAttribute("data-stato", "fatto", { timeout: 60_000 });

  await context.setOffline(true);
  // Anche il codice QR di una tappa si apre: porta alla pagina scaricata.
  await page.goto("/tappa/3/?lang=it", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\?tappa=3&lang=it/);
  await expect(page.locator("#detail-number")).toHaveText("3");
  await expect(page.locator(".leaflet-riserva-pane img")).toHaveCount(1);
  for (const n of [1, numeri.at(-1)]) {
    await stopButton(page, n).click();
    await expectAudioPlaying(page);
    // Saltare avanti chiede al file un pezzo solo: è il caso delicato.
    await page.locator("audio").evaluate((a) => { a.currentTime = a.duration * 0.6; });
    await expect.poll(() => page.locator("audio").evaluate((a) => a.readyState >= 2 && a.currentTime / a.duration)).toBeGreaterThan(0.59);
    await expect(page.locator("#map-live-caption")).toContainText(/\S/);
  }

  await context.setOffline(false);
  await page.goto("/?lang=it", { waitUntil: "domcontentloaded" });
  await expect(box).toHaveAttribute("data-stato", "fatto", { timeout: 15_000 });
  await box.locator("button").click();
  await expect(box).toHaveAttribute("data-stato", "invito");
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).filter((k) => k.endsWith(":percorso")).length)).toBe(0);
});
