// @ts-check
// verifies: [REQ-011], [TC-009]

import { expect, test } from "@playwright/test";
import { expectWcagAA, installPrintSpy, tabIntoPanel } from "./helpers.js";

test.describe("Desktop shell, 3-tab navigation & < 1024 px viewport guard", () => {
  test("initial load at 1023 px shows WCAG-compliant blocking German notice and disables workspace", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1023, height: 800 });
    await page.goto("./");

    const guard = page.locator("viewport-guard");
    const workspace = page.locator("#workspace");

    await expect(guard).toBeVisible();
    await expect(
      guard.getByRole("heading", { name: "Desktop-Ansicht erforderlich" }),
    ).toBeVisible();
    await expect(guard).toContainText("mindestens 1024 px");
    await expect(workspace).toBeHidden();
    await expect(workspace).toHaveJSProperty("inert", true);
    await expect(workspace).toHaveAttribute("aria-hidden", "true");

    await page.keyboard.press("Tab");
    const focusInsideWorkspace = await page.evaluate(() =>
      Boolean(document.getElementById("workspace")?.contains(document.activeElement)),
    );
    expect(focusInsideWorkspace).toBe(false);

    await expectWcagAA(page);
  });

  test("1023 px <-> 1024 px boundary transition toggles notice and workspace automatically", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1023, height: 800 });
    await page.goto("./");

    const guard = page.locator("viewport-guard");
    const workspace = page.locator("#workspace");

    await expect(guard).toBeVisible();
    await expect(workspace).toBeHidden();

    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(guard).toBeHidden();
    await expect(workspace).toBeVisible();
    await expect(workspace).toHaveJSProperty("inert", false);
    await expect(workspace).not.toHaveAttribute("aria-hidden", "true");
    await expect(page.getByRole("heading", { level: 1, name: "Web DIN Letter" })).toBeVisible();

    await page.setViewportSize({ width: 1023, height: 800 });
    await expect(guard).toBeVisible();
    await expect(workspace).toBeHidden();
    await expect(workspace).toHaveJSProperty("inert", true);
    await expect(workspace).toHaveAttribute("aria-hidden", "true");
  });

  test("preserves in-memory LetterStore state and active tab across < 1024 px resize", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");

    expect(await page.evaluate(() => "store" in window)).toBe(false);

    await page.getByRole("tab", { name: "Info" }).click();
    await expect(page.getByRole("tab", { name: "Info" })).toHaveAttribute("aria-selected", "true");

    await page.evaluate(
      ({ subject, senderName }) => {
        const sidebar = /** @type {any} */ (document.querySelector("authoring-sidebar"));
        sidebar.store.updateLetter((/** @type {any} */ l) => ({
          ...l,
          sender: { ...l.sender, name: senderName },
          textArea: { ...l.textArea, subject },
        }));
      },
      { subject: "Kündigung Mietvertrag", senderName: "Erika Mustermann" },
    );

    await page.setViewportSize({ width: 800, height: 800 });
    await expect(page.locator("viewport-guard")).toBeVisible();

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator("viewport-guard")).toBeHidden();
    await expect(page.getByRole("tab", { name: "Info" })).toHaveAttribute("aria-selected", "true");

    const preserved = await page.evaluate(() => {
      const letter = /** @type {any} */ (document.querySelector("authoring-sidebar")).store.getLetter();
      return {
        senderName: letter.sender.name,
        subject: letter.textArea.subject,
        complimentaryClose: letter.textArea.complimentaryClose,
      };
    });
    expect(preserved).toEqual({
      senderName: "Erika Mustermann",
      subject: "Kündigung Mietvertrag",
      complimentaryClose: "Mit freundlichen Grüßen",
    });
  });

  test("keyboard-only tab & Tab-key step navigation, print-request, AGPL link, bundled fonts & WCAG 2.1 AA", async ({
    page,
  }) => {
    /** @type {string[]} */
    const externalRequests = [];
    /** @type {string[]} */
    const failedResponses = [];

    page.on("request", (req) => {
      const { hostname } = new URL(req.url());
      if (hostname !== "127.0.0.1" && hostname !== "localhost") externalRequests.push(req.url());
    });
    page.on("response", (res) => {
      if (res.status() >= 400) failedResponses.push(`${res.status()} ${res.url()}`);
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");

    // Verify bundled IBM Plex Sans (400 & 700) loaded
    const loadedPlexWeights = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts)
        .filter((f) => f.family.replace(/['"]/g, "") === "IBM Plex Sans" && f.status === "loaded")
        .map((f) => String(f.weight))
        .sort();
    });
    expect(loadedPlexWeights).toEqual(expect.arrayContaining(["400", "700"]));

    const addressTab = page.getByRole("tab", { name: "Anschrift" });
    const infoTab = page.getByRole("tab", { name: "Info" });
    const textTab = page.getByRole("tab", { name: "Text" });
    const addressPanel = page.locator('[data-tab-slot="address"]');
    const infoPanel = page.locator('[data-tab-slot="info"]');
    const textPanel = page.locator('[data-tab-slot="text"]');

    // ARIA tab <-> tabpanel linkage
    for (const [tab, panel] of /** @type {const} */ ([
      [addressTab, addressPanel],
      [infoTab, infoPanel],
      [textTab, textPanel],
    ])) {
      const tabId = await tab.getAttribute("id");
      const panelId = await panel.getAttribute("id");
      expect(tabId).toBeTruthy();
      expect(panelId).toBeTruthy();
      await expect(tab).toHaveAttribute("aria-controls", /** @type {string} */ (panelId));
      await expect(panel).toHaveAttribute("aria-labelledby", /** @type {string} */ (tabId));
    }

    await expect(addressTab).toHaveAttribute("aria-selected", "true");
    await expect(addressPanel).toBeVisible();
    await expect(infoPanel).toBeHidden();
    await expect(textPanel).toBeHidden();

    // Keyboard tablist navigation (ArrowRight, wrap, End, Home, ArrowLeft wrap)
    await addressTab.focus();
    const keyTransitions = /** @type {const} */ ([
      ["ArrowRight", infoTab, infoPanel],
      ["ArrowRight", textTab, textPanel],
      ["ArrowRight", addressTab, addressPanel],
      ["End", textTab, textPanel],
      ["Home", addressTab, addressPanel],
      ["ArrowLeft", textTab, textPanel],
      ["Home", addressTab, addressPanel],
    ]);
    for (const [key, expectedTab, expectedPanel] of keyTransitions) {
      await page.keyboard.press(key);
      await expect(expectedTab).toBeFocused();
      await expect(expectedTab).toHaveAttribute("aria-selected", "true");
      await expect(expectedPanel).toBeVisible();
    }

    // Roving tabindex -> Tab enters active panel, never inactive tabs
    await tabIntoPanel(page);
    await expect(infoTab).not.toBeFocused();
    await expect(textTab).not.toBeFocused();
    await expect(page.getByLabel("Name / Bezeichnung")).toBeFocused();

    // Step 1 -> 2 via keyboard
    await page.getByRole("button", { name: "Zum Informationsblock" }).focus();
    await page.keyboard.press("Enter");
    await expect(infoTab).toHaveAttribute("aria-selected", "true");
    await expect(infoTab).toBeFocused();

    await tabIntoPanel(page);
    await expect(page.getByLabel("Ihr Zeichen")).toBeFocused();

    // Step 2 -> 3 via keyboard
    const backToAddressBtn = page.getByRole("button", { name: "Anschrift" });
    await backToAddressBtn.focus();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Zum Text" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(textTab).toHaveAttribute("aria-selected", "true");
    await expect(textTab).toBeFocused();

    await tabIntoPanel(page);
    await expect(page.getByLabel("Betreff", { exact: true })).toBeFocused();

    const backToInfoBtn = page.getByRole("button", { name: "Informationsblock" });
    const printBtn = page.getByRole("button", { name: "Drucken" });
    await backToInfoBtn.focus();
    await page.keyboard.press("Tab");
    await expect(printBtn).toBeFocused();

    // "Drucken" dispatches bubbling print-request event and invokes window.print()
    await installPrintSpy(page);
    await page.evaluate(() => {
      document.addEventListener(
        "print-request",
        () => {
          document.documentElement.dataset["testPrintRequests"] = "1";
        },
        { once: true },
      );
    });
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("data-test-print-requests", "1");

    // Step backward 3 -> 2 -> 1
    await page.keyboard.press("Shift+Tab");
    await expect(backToInfoBtn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(infoTab).toHaveAttribute("aria-selected", "true");
    await expect(infoTab).toBeFocused();

    await backToAddressBtn.focus();
    await page.keyboard.press("Enter");
    await expect(addressTab).toHaveAttribute("aria-selected", "true");
    await expect(addressTab).toBeFocused();

    // AGPL-3.0 Corresponding Source link
    const sourceLink = page.getByRole("link", { name: /Quellcode \(AGPL-3\.0\)/ });
    await expect(sourceLink).toBeVisible();
    await expect(sourceLink).toHaveAttribute("href", "https://github.com/rucub100/web-din-letter");
    await expect(sourceLink).toHaveAttribute("target", "_blank");
    await expect(sourceLink).toHaveAttribute("rel", /noopener/);
    await expect(sourceLink).toHaveAttribute("rel", /noreferrer/);

    expect(externalRequests).toEqual([]);
    expect(failedResponses).toEqual([]);
    await expectWcagAA(page);
  });
});
