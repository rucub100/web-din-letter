// @ts-check
// verifies: [REQ-011], [TC-009]

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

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

    // Keyboard Tab must not reach any control inside the inert workspace
    await page.keyboard.press("Tab");
    const focusInsideWorkspace = await page.evaluate(() => {
      const ws = document.getElementById("workspace");
      return Boolean(ws && ws.contains(document.activeElement));
    });
    expect(focusInsideWorkspace).toBe(false);

    // Narrow-viewport guard screen passes WCAG 2.1 AA
    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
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

    // Widen to exact 1024 px threshold -> desktop workspace activates
    await page.setViewportSize({ width: 1024, height: 800 });
    await expect(guard).toBeHidden();
    await expect(workspace).toBeVisible();
    await expect(workspace).toHaveJSProperty("inert", false);
    await expect(workspace).not.toHaveAttribute("aria-hidden", "true");
    await expect(
      page.getByRole("heading", { level: 1, name: "Web DIN Letter" }),
    ).toBeVisible();

    // Shrink back to 1023 px -> blocking notice returns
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

    // Verify no global window.store leakage
    const hasWindowStore = await page.evaluate(() => "store" in window);
    expect(hasWindowStore).toBe(false);

    // Switch to Info tab and update in-memory Letter state through the mounted sidebar store
    await page.getByRole("tab", { name: "Info" }).click();
    await expect(page.getByRole("tab", { name: "Info" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    const updatedSubject = "Kündigung Mietvertrag";
    const updatedSender = "Erika Mustermann";
    await page.evaluate(
      ({ subject, senderName }) => {
        const sidebar = /** @type {any} */ (
          document.querySelector("authoring-sidebar")
        );
        sidebar.store.updateLetter((/** @type {any} */ current) => ({
          ...current,
          sender: { ...current.sender, name: senderName },
          textArea: { ...current.textArea, subject },
        }));
      },
      { subject: updatedSubject, senderName: updatedSender },
    );

    // Shrink below 1024 px -> blocking notice shown
    await page.setViewportSize({ width: 800, height: 800 });
    await expect(page.locator("viewport-guard")).toBeVisible();

    // Widen back to desktop -> workspace returns with Letter state & active tab intact
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator("viewport-guard")).toBeHidden();
    await expect(page.getByRole("tab", { name: "Info" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    const preserved = await page.evaluate(() => {
      const sidebar = /** @type {any} */ (
        document.querySelector("authoring-sidebar")
      );
      const letter = sidebar.store.getLetter();
      return {
        senderName: letter.sender.name,
        subject: letter.textArea.subject,
        complimentaryClose: letter.textArea.complimentaryClose,
      };
    });

    expect(preserved).toEqual({
      senderName: updatedSender,
      subject: updatedSubject,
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

    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
        externalRequests.push(request.url());
      }
    });
    page.on("response", (response) => {
      if (response.status() >= 400) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");

    // Verify bundled IBM Plex Sans (400 & 700) actually loaded without broken assets
    const loadedPlexWeights = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts)
        .filter(
          (font) =>
            font.family.replace(/['"]/g, "") === "IBM Plex Sans" &&
            font.status === "loaded",
        )
        .map((font) => String(font.weight))
        .sort();
    });
    expect(loadedPlexWeights).toEqual(expect.arrayContaining(["400", "700"]));

    const addressTab = page.getByRole("tab", { name: "Anschrift" });
    const infoTab = page.getByRole("tab", { name: "Info" });
    const textTab = page.getByRole("tab", { name: "Text" });
    const addressPanel = page.locator('[data-tab-slot="address"]');
    const infoPanel = page.locator('[data-tab-slot="info"]');
    const textPanel = page.locator('[data-tab-slot="text"]');

    // Verify ARIA tab <-> tabpanel linkage
    for (const { tab, panel } of [
      { tab: addressTab, panel: addressPanel },
      { tab: infoTab, panel: infoPanel },
      { tab: textTab, panel: textPanel },
    ]) {
      const tabId = await tab.getAttribute("id");
      const panelId = await panel.getAttribute("id");
      expect(tabId).toBeTruthy();
      expect(panelId).toBeTruthy();
      await expect(tab).toHaveAttribute(
        "aria-controls",
        /** @type {string} */ (panelId),
      );
      await expect(panel).toHaveAttribute(
        "aria-labelledby",
        /** @type {string} */ (tabId),
      );
    }

    // Initial state: Anschrift active
    await expect(addressTab).toHaveAttribute("aria-selected", "true");
    await expect(addressPanel).toBeVisible();
    await expect(infoPanel).toBeHidden();
    await expect(textPanel).toBeHidden();

    // Keyboard navigation on tablist: ArrowRight, wrap, End, Home, ArrowLeft wrap
    await addressTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(infoTab).toBeFocused();
    await expect(infoTab).toHaveAttribute("aria-selected", "true");
    await expect(infoPanel).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(textTab).toBeFocused();
    await expect(textTab).toHaveAttribute("aria-selected", "true");
    await expect(textPanel).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(addressTab).toBeFocused();
    await expect(addressTab).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("End");
    await expect(textTab).toBeFocused();
    await expect(textTab).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("Home");
    await expect(addressTab).toBeFocused();
    await expect(addressTab).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("ArrowLeft");
    await expect(textTab).toBeFocused();
    await expect(textTab).toHaveAttribute("aria-selected", "true");

    // Return to Tab 1 and verify roving tabindex: Tab skips inactive tabs (never focuses Info/Text)
    await page.keyboard.press("Home");
    await expect(addressTab).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(infoTab).not.toBeFocused();
    await expect(textTab).not.toBeFocused();
    // Firefox makes scrollable overflow containers a keyboard stop before their first input
    const focusedIsPanels = await page.evaluate(() =>
      Boolean(document.activeElement?.classList.contains("ui-tabs__panels")),
    );
    if (focusedIsPanels) {
      await page.keyboard.press("Tab");
    }
    await expect(page.getByLabel("Name / Bezeichnung")).toBeFocused();

    // Activate "Zum Informationsblock" step button via keyboard
    const toInfoBtn = page.getByRole("button", {
      name: "Zum Informationsblock",
    });
    await toInfoBtn.focus();
    await page.keyboard.press("Enter");
    await expect(infoTab).toHaveAttribute("aria-selected", "true");
    await expect(infoTab).toBeFocused();

    // Tab 2 -> Tab enters the Info panel (first field "Ihr Zeichen"), then step buttons work via keyboard
    await page.keyboard.press("Tab");
    const focusedIsInfoPanels = await page.evaluate(() =>
      Boolean(document.activeElement?.classList.contains("ui-tabs__panels")),
    );
    if (focusedIsInfoPanels) {
      await page.keyboard.press("Tab");
    }
    await expect(page.getByLabel("Ihr Zeichen")).toBeFocused();

    const backToAddressBtn = page.getByRole("button", { name: "Anschrift" });
    const toTextBtn = page.getByRole("button", { name: "Zum Text" });
    await backToAddressBtn.focus();
    await expect(backToAddressBtn).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(toTextBtn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(textTab).toHaveAttribute("aria-selected", "true");
    await expect(textTab).toBeFocused();

    // Tab 3 -> Tab enters the Text panel (first field "Betreff"), then step buttons work via keyboard
    await page.keyboard.press("Tab");
    const focusedIsTextPanels = await page.evaluate(() =>
      Boolean(document.activeElement?.classList.contains("ui-tabs__panels")),
    );
    if (focusedIsTextPanels) {
      await page.keyboard.press("Tab");
    }
    await expect(page.getByLabel("Betreff", { exact: true })).toBeFocused();

    const backToInfoBtn = page.getByRole("button", {
      name: "Informationsblock",
    });
    const printBtn = page.getByRole("button", { name: "Drucken" });
    await backToInfoBtn.focus();
    await expect(backToInfoBtn).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(printBtn).toBeFocused();

    // Activating "Drucken" via keyboard dispatches bubbling print-request event
    await page.evaluate(() => {
      let count = 0;
      document.addEventListener(
        "print-request",
        () => {
          count += 1;
          document.documentElement.dataset["testPrintRequests"] = String(count);
        },
        { once: true },
      );
    });
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute(
      "data-test-print-requests",
      "1",
    );

    // Step backward via Shift+Tab -> "Informationsblock" -> Enter -> Info -> "Anschrift" -> Enter -> Anschrift
    await page.keyboard.press("Shift+Tab");
    await expect(backToInfoBtn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(infoTab).toHaveAttribute("aria-selected", "true");
    await expect(infoTab).toBeFocused();

    await backToAddressBtn.focus();
    await expect(backToAddressBtn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(addressTab).toHaveAttribute("aria-selected", "true");
    await expect(addressTab).toBeFocused();

    // AGPL-3.0 Corresponding Source link
    const sourceLink = page.getByRole("link", {
      name: /Quellcode \(AGPL-3\.0\)/,
    });
    await expect(sourceLink).toBeVisible();
    await expect(sourceLink).toHaveAttribute(
      "href",
      "https://github.com/rucub100/web-din-letter",
    );
    await expect(sourceLink).toHaveAttribute("target", "_blank");
    await expect(sourceLink).toHaveAttribute("rel", /noopener/);
    await expect(sourceLink).toHaveAttribute("rel", /noreferrer/);

    // Zero third-party requests and zero 4xx/5xx asset responses
    expect(externalRequests).toEqual([]);
    expect(failedResponses).toEqual([]);

    // WCAG 2.1 AA check on the desktop authoring shell
    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });
});
