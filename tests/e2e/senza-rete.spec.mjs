import { spawn } from "node:child_process";
import { expect, test } from "@playwright/test";
import { enterSite, expectAudioPlaying, stopButton } from "./helpers.mjs";
import { numeri, slug } from "./sito.mjs";

// "Senza rete" qui vuol dire che il sito non risponde più: un server tutto suo, che la prova spegne e riaccende.
// (Il finto "offline" di Playwright, con il motore di Safari, blocca anche ciò che il telefono ha già in memoria.)
const porta = Number(process.env.E2E_PORT || 4173) + 700;
const sito = `http://127.0.0.1:${porta}`;
test.use({
  serviceWorkers: "allow",
  baseURL: sito,
  storageState: { cookies: [], origins: [{ origin: sito, localStorage: [{ name: `${slug}-email-step-done`, value: "true" }] }] },
});

let server;
const accendi = async () => {
  server = spawn("node", ["dev-server.mjs", String(porta)], { env: { ...process.env, E2E_STATIC_ROOT: process.env.E2E_STATIC_ROOT || "dist" }, stdio: "ignore" });
  await expect.poll(() => fetch(sito).then((r) => r.ok, () => false)).toBe(true);
};
const spegni = async () => {
  server?.kill("SIGKILL");
  await expect.poll(() => fetch(sito).then(() => false, () => true)).toBe(true);
};
test.afterEach(() => server?.kill("SIGKILL"));

test("the downloaded route opens and plays without a connection", async ({ page }, testInfo) => {
  test.skip(!["mobile-chrome", "iphone-safari"].includes(testInfo.project.name), "Si scarica solo sul telefono.");
  test.setTimeout(120_000);
  test.skip(Boolean(process.env.E2E_BASE_URL), "Serve un server da spegnere.");
  await accendi();
  await enterSite(page);
  const box = page.locator(".tp-scarica");
  await expect(box).toBeVisible({ timeout: 15_000 });
  await expect(box.locator("p")).toContainText(/\d+\sMB/);
  // Prima un po' di ascolto: finché la voce parla il pop-up non c'è, alla prima pausa sì.
  await page.evaluate((s) => localStorage.removeItem(`${s}-scarica-chiesto`), slug);
  await page.waitForTimeout(3_500);
  await expect(page.locator(".tp-scarica-domanda")).toHaveCount(0);
  await stopButton(page, 1).click();
  await expectAudioPlaying(page);
  await page.locator("audio").evaluate((a) => { a.playbackRate = 12; });
  await expect.poll(() => page.locator("audio").evaluate((a) => a.currentTime), { timeout: 40_000 }).toBeGreaterThan(64);
  await expect(page.locator(".tp-scarica-domanda")).toHaveCount(0);
  await page.locator("audio").evaluate((a) => a.pause());
  const domanda = page.locator(".tp-scarica-domanda");
  await expect(domanda).toBeVisible({ timeout: 15_000 });
  await expect(domanda).toContainText(/\d+\sMB/);
  await domanda.locator(".si").click();
  await expect(box).toHaveAttribute("data-stato", "fatto", { timeout: 60_000 });
  await expect(domanda).toHaveAttribute("data-stato", "fatto");
  await domanda.locator(".no").click();
  await expect(domanda).toHaveCount(0);
  await expect(page.locator("#map-download-button")).toHaveAttribute("data-stato", "fatto");

  await spegni();
  await page.goto("/?tappa=1&lang=it", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#detail-number")).toHaveText("1");
  // Anche il codice QR di una tappa si apre: porta alla pagina scaricata.
  await page.goto("/tappa/3/?lang=it", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\?tappa=3&lang=it/);
  await expect(page.locator("#detail-number")).toHaveText("3");
  await expect(page.locator(".leaflet-riserva-pane img")).toHaveCount(1);
  for (const n of [1, numeri.at(-1)]) {
    await stopButton(page, n).click();
    await expectAudioPlaying(page);
    await expect.poll(() => page.locator("audio").evaluate((a) => a.currentTime)).toBeGreaterThan(1);
    // Per saltare avanti il lettore chiede un pezzo del file: dev'essere proprio quello.
    const pezzo = await page.locator("audio").evaluate(async (a) => {
      const intero = new Uint8Array(await (await fetch(a.currentSrc)).arrayBuffer());
      const r = await fetch(a.currentSrc, { headers: { Range: "bytes=100000-100999" } });
      const parte = new Uint8Array(await r.arrayBuffer());
      return { stato: r.status, limiti: r.headers.get("Content-Range") === `bytes 100000-100999/${intero.length}`, lunghezza: parte.length, uguale: parte.every((b, k) => b === intero[100000 + k]) };
    });
    expect(pezzo).toEqual({ stato: 206, limiti: true, lunghezza: 1000, uguale: true });
    if (testInfo.project.name === "mobile-chrome") {
      // Il Safari per Linux di GitHub non legge la durata di questi MP3, con o senza rete: lì il salto non si può provare.
      await page.locator("audio").evaluate((a) => { a.currentTime = a.duration * 0.6; });
      await expect.poll(() => page.locator("audio").evaluate((a) => a.currentTime / a.duration)).toBeGreaterThan(0.59);
    }
    await expect(page.locator("#map-live-caption")).toContainText(/\S/);
  }

  await accendi();
  await page.goto("/?lang=it", { waitUntil: "domcontentloaded" });
  await expect(box).toHaveAttribute("data-stato", "fatto", { timeout: 15_000 });
  await box.locator("button").click();
  await expect(box).toHaveAttribute("data-stato", "invito");
  await expect.poll(() => page.evaluate(async () => (await caches.keys()).filter((k) => k.endsWith(":percorso")).length)).toBe(0);
});
