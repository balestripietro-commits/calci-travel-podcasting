import { expect, test } from "@playwright/test";
import { enterSite, openFullPlayer } from "./helpers.mjs";

// Alla prima visita parte il testo normale, anche su telefono.
test("il testo parte normale senza preferenze salvate", async ({ page }) => {
  await page.goto("/?tappa=1&lang=it", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#text-size-picker select")).toHaveValue("0");
  await expect(page.locator("html")).not.toHaveClass(/easy-read/);
});

test("le chiavi vecchie della dimensione del testo non bloccano il testo grande", async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("tp-text", "1");
      localStorage.setItem("tp-easy", "1");
      sessionStorage.setItem("seeded", "1");
    }
  });
  await page.goto("/?tappa=1&lang=it", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#text-size-picker select")).toHaveValue("0");
  await page.locator("#text-size-picker select").selectOption("2");
  await expect(page.locator("html")).toHaveClass(/text-2/);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("#text-size-picker select")).toHaveValue("2");
});

// Player a schermo intero (vista foto) senza scorrimento orizzontale sui telefoni più comuni.
for (const width of [360, 375, 412]) {
  for (const level of ["0", "2"]) {
    test(`player a schermo intero entro lo schermo a ${width}px, testo livello ${level}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.addInitScript((value) => localStorage.setItem("tp-testo", value), level);
      await enterSite(page);
      await openFullPlayer(page);
      if (await page.evaluate(() => document.body.classList.contains("is-mobile-map-player-mode"))) {
        await page.locator("#player-map-button").click();
      }
      await expect(page.locator("#detail-artwork-image")).toBeVisible();
      await page.waitForTimeout(400);
      const overflow = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll("#player-overlay *")]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.width > 0 && box.right > vw + 1 && getComputedStyle(el).visibility !== "hidden";
          })
          .map((el) => `${el.tagName}.${el.className}`);
        return { scroll: document.documentElement.scrollWidth - vw, wide };
      });
      expect(overflow.scroll).toBeLessThanOrEqual(0);
      expect(overflow.wide).toEqual([]);
    });
  }
}
