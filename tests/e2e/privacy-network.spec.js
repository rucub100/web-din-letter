// @ts-check
// verifies: [NFR-002], [REQ-014], [REQ-016], [CON-002], [TC-011]

import { expect, test } from "@playwright/test";
import {
  dispatchRichPaste,
  fillLetter,
  getAddressFields,
  getTextFields,
  installPrintSpy,
  SAMPLE_LETTER_FIXTURE,
  TALL_INFO_FIXTURE,
} from "./helpers.js";

const STATIC_ASSET_PATTERN = /(\/|\.(?:html|css|js|mjs|woff2|svg|png|ico|txt))$/i;

test.describe("Local-first privacy & zero post-load network egress (NFR-002, REQ-014, REQ-016, TC-011)", () => {
  test("loads strictly same-origin static assets without errors and emits 0 outbound requests during authoring, live preview & printing", async ({
    page,
  }) => {
    /** @type {Array<{ url: string, method: string, resourceType: string }>} */
    const initialLoadRequests = [];
    /** @type {Array<{ url: string, method: string, resourceType: string }>} */
    const postLoadRequests = [];
    /** @type {string[]} */
    const failedResponses = [];
    /** @type {string[]} */
    const runtimeErrors = [];
    let isPostLoad = false;

    page.on("pageerror", (err) => runtimeErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") runtimeErrors.push(msg.text());
    });
    page.on("request", (req) => {
      const url = req.url();
      if (url.startsWith("data:") || url.startsWith("blob:")) return;
      const entry = { url, method: req.method(), resourceType: req.resourceType() };
      if (isPostLoad) postLoadRequests.push(entry);
      else initialLoadRequests.push(entry);
    });
    page.on("response", (res) => {
      if (res.status() >= 400) failedResponses.push(`${res.status()} ${res.url()}`);
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    const response = await page.goto("./", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    await page.evaluate(() => document.fonts.ready);

    // Phase 1: Initial load must be strictly same-origin static GET assets under /web-din-letter/
    const appOrigin = new URL(page.url()).origin;
    expect(initialLoadRequests.length).toBeGreaterThan(0);
    for (const req of initialLoadRequests) {
      const parsed = new URL(req.url);
      expect(parsed.origin).toBe(appOrigin);
      expect(parsed.pathname.startsWith("/web-din-letter/")).toBe(true);
      expect(req.method).toBe("GET");
      expect(STATIC_ASSET_PATTERN.test(parsed.pathname)).toBe(true);
    }

    // Bundled IBM Plex Sans Regular & Bold WOFF2 fonts loaded from same origin
    const loadedFontUrls = initialLoadRequests
      .filter((req) => req.url.endsWith(".woff2"))
      .map((req) => new URL(req.url).pathname);
    expect(loadedFontUrls).toEqual(
      expect.arrayContaining([
        "/web-din-letter/fonts/ibm-plex-sans/IBMPlexSans-Regular.woff2",
        "/web-din-letter/fonts/ibm-plex-sans/IBMPlexSans-Bold.woff2",
      ]),
    );
    expect(failedResponses).toEqual([]);
    expect(runtimeErrors).toEqual([]);

    // Phase 2: Switch observer to post-load mode — strictly 0 outbound network requests allowed
    isPostLoad = true;

    await fillLetter(page, {
      ...SAMPLE_LETTER_FIXTURE,
      info: TALL_INFO_FIXTURE,
    });

    // Exercise return-address mode toggles and rich paste across authoring tabs
    await page.getByRole("tab", { name: "Anschrift" }).click();
    const addr = getAddressFields(page);
    await addr.returnAddress.delimiterComma.click();
    await addr.returnAddress.custom.click();
    await addr.returnAddress.customInput.fill("E. Mustermann · Musterstr. 12 · 10115 Berlin");
    await addr.returnAddress.auto.click();
    await addr.returnAddress.delimiterDot.click();

    await page.getByRole("tab", { name: "Text" }).click();
    const text = getTextFields(page);
    await text.sensitiveSpacing.click();
    await dispatchRichPaste(
      text.body,
      "Zusätzlicher Absatz nach dem Laden.\n\nMit Dank für Ihre Rückmeldung.",
      "<p><strong>Zusätzlicher Absatz</strong> nach dem Laden.</p><p>Mit Dank für Ihre Rückmeldung.</p>",
    );

    const sheet = page.locator(".letter-sheet__page");
    await expect(sheet).toContainText("Erika Mustermann · Musterstraße 12 · 10115 Berlin");
    await expect(sheet).toContainText("Zusätzlicher Absatz nach dem Laden.");

    // Trigger browser print flow via Drucken button & synthetic beforeprint/afterprint
    await installPrintSpy(page);
    await page.locator("authoring-sidebar").getByRole("button", { name: "Drucken" }).click();
    await page.evaluate(() => {
      window.dispatchEvent(new Event("beforeprint"));
      window.dispatchEvent(new Event("afterprint"));
    });

    const printCount = await page.evaluate(() => /** @type {any} */ (window).__printCalls.length);
    expect(printCount).toBe(1);

    expect(postLoadRequests).toEqual([]);
    expect(failedResponses).toEqual([]);
    expect(runtimeErrors).toEqual([]);
  });
});
