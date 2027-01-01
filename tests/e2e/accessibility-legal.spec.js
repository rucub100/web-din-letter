// @ts-check
// verifies: [CON-005], [CON-007], [NFR-003], [TC-012]

import { expect, test } from "@playwright/test";
import {
  dispatchRichPaste,
  expectWcagAA,
  getAddressFields,
  getInfoFields,
  getTextFields,
  installPrintSpy,
  makeNumberedLines,
  openDesktopApp,
} from "./helpers.js";

/**
 * Advances focus using only keyboard `Tab` presses until `target` is focused,
 * verifying forward keyboard reachability without mouse clicks or programmatic focus.
 *
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').Locator} target
 * @param {number} [maxTabs]
 */
async function tabUntilFocused(page, target, maxTabs = 45) {
  for (let step = 0; step < maxTabs; step += 1) {
    await page.keyboard.press("Tab");
    const isFocused = await target.evaluate((el) => el === document.activeElement);
    if (isFocused) return;
  }
  await expect(target).toBeFocused();
}

test.describe("Authoring UI accessibility (WCAG 2.1 AA), keyboard-only E2E & legal compliance (CON-005, CON-007, NFR-003, TC-012)", () => {
  test("passes WCAG 2.1 AA across all 3 authoring tabs (excluding paper preview) with German metadata & AGPL-3.0 source link", async ({
    page,
  }) => {
    await openDesktopApp(page);

    // German language & document metadata (CON-007)
    await expect(page.locator("html")).toHaveAttribute("lang", "de");
    await expect(page).toHaveTitle(/Web DIN Letter/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Web DIN Letter");
    await expect(page.getByRole("complementary", { name: "Brief-Editor" })).toBeVisible();
    await expect(page.getByRole("main", { name: "Briefvorschau" })).toBeVisible();
    await expect(page.getByRole("tablist", { name: "Briefbereiche" })).toBeVisible();

    // Visible AGPL-3.0 Corresponding Source link (CON-005)
    const sourceLink = page.getByRole("link", { name: /Quellcode \(AGPL-3\.0\)/ });
    await expect(sourceLink).toBeVisible();
    await expect(sourceLink).toHaveAttribute(
      "href",
      "https://github.com/rucub100/web-din-letter",
    );
    await expect(sourceLink).toHaveAttribute("target", "_blank");
    await expect(sourceLink).toHaveAttribute("rel", /noopener/);
    await expect(sourceLink).toHaveAttribute("rel", /noreferrer/);

    // Audit all 3 tabs in default state, scoped to authoring UI (excluding <letter-sheet> per NFR-003)
    for (const tabName of ["Anschrift", "Info", "Text"]) {
      await page.getByRole("tab", { name: tabName }).click();
      await expectWcagAA(page, { exclude: "letter-sheet" });
    }

    // Also audit Text tab while an accessible German capacity warning notice is visible
    const text = getTextFields(page);
    await text.subject.fill("Kündigung Mietvertrag");
    await dispatchRichPaste(
      text.body,
      makeNumberedLines(55),
      `<p>${makeNumberedLines(55).replace(/\n/g, "<br>")}</p>`,
    );
    await expect(text.notice).toBeVisible();
    await expect(text.notice).toContainText(/277 mm/);
    await expectWcagAA(page, { exclude: "letter-sheet" });
  });

  test("composes a complete letter across Anschrift → Info → Text and triggers Drucken using keyboard only", async ({
    page,
  }) => {
    await openDesktopApp(page);
    const originalTitle = await page.title();
    await installPrintSpy(page);

    const addr = getAddressFields(page);
    const info = getInfoFields(page);
    const text = getTextFields(page);

    const expectedToday = await info.date.evaluate((el) =>
      /** @type {HTMLInputElement} */ (el).value,
    );
    expect(expectedToday).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    // 1. Anschrift tab — reach sender & recipient controls strictly via Tab and type via keyboard
    await tabUntilFocused(page, page.getByRole("tab", { name: "Anschrift" }), 10);
    await tabUntilFocused(page, addr.sender.name);
    await page.keyboard.type("Erika Mustermann");
    await tabUntilFocused(page, addr.sender.street);
    await page.keyboard.type("Musterstraße 12");
    await tabUntilFocused(page, addr.sender.postalCode);
    await page.keyboard.type("10115");
    await tabUntilFocused(page, addr.sender.city);
    await page.keyboard.type("Berlin");

    await tabUntilFocused(page, addr.endorsements.input);
    await page.keyboard.type("Einschreiben");

    await tabUntilFocused(page, addr.recipient.addressee);
    await page.keyboard.type("Wohnungsbau GmbH");
    await tabUntilFocused(page, addr.recipient.street);
    await page.keyboard.type("Ämterstraße 7");
    await tabUntilFocused(page, addr.recipient.postalCode);
    await page.keyboard.type("80331");
    await tabUntilFocused(page, addr.recipient.city);
    await page.keyboard.type("München");

    // Step 1 -> 2 via keyboard Enter on "Zum Informationsblock"
    await tabUntilFocused(page, page.getByRole("button", { name: "Zum Informationsblock" }));
    await page.keyboard.press("Enter");
    await expect(page.getByRole("tab", { name: "Info" })).toHaveAttribute("aria-selected", "true");

    // 2. Info tab — enter Bezugszeichen & Kommunikationsangaben via keyboard (keep default ISO Datum)
    await tabUntilFocused(page, info.yourRef);
    await page.keyboard.type("MV-2026-44");
    await tabUntilFocused(page, info.name);
    await page.keyboard.type("Erika Mustermann");
    await tabUntilFocused(page, info.email);
    await page.keyboard.type("erika@beispiel.de");

    // Step 2 -> 3 via keyboard Enter on "Zum Text"
    await tabUntilFocused(page, page.getByRole("button", { name: "Zum Text" }));
    await page.keyboard.press("Enter");
    await expect(page.getByRole("tab", { name: "Text" })).toHaveAttribute("aria-selected", "true");

    // 3. Text tab — compose Betreff, Anrede, Brieftext & Unterzeichnender via keyboard
    await tabUntilFocused(page, text.subject);
    await page.keyboard.type("Kündigung Mietvertrag");
    await tabUntilFocused(page, text.salutation);
    await page.keyboard.type("Sehr geehrte Damen und Herren,");
    await tabUntilFocused(page, text.body);
    await page.keyboard.type("hiermit kündige ich meinen Vertrag fristgerecht.");
    await tabUntilFocused(page, text.signer);
    await page.keyboard.type("Erika Mustermann");

    // Verify live preview updated from keyboard-only authoring
    const sheet = page.locator(".letter-sheet__page");
    await expect(sheet).toContainText("Erika Mustermann · Musterstraße 12 · 10115 Berlin");
    await expect(sheet).toContainText("Wohnungsbau GmbH");
    await expect(sheet).toContainText("MV-2026-44");
    await expect(sheet).toContainText("Kündigung Mietvertrag");
    await expect(sheet).toContainText("hiermit kündige ich meinen Vertrag fristgerecht.");

    // 4. Trigger "Drucken" via keyboard Enter
    await tabUntilFocused(page, page.getByRole("button", { name: "Drucken" }));
    await page.keyboard.press("Enter");

    const printCalls = await page.evaluate(() => /** @type {any} */ (window).__printCalls);
    expect(printCalls).toEqual([
      {
        titleDuringPrint: `${expectedToday}_kuendigung_mietvertrag`,
        titleAfterPrint: originalTitle,
      },
    ]);
    await expect(page).toHaveTitle(originalTitle);
  });
});
