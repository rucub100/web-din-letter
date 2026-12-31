// @ts-check
// verifies: [REQ-011], [TC-009]

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Desktop shell, 3-tab navigation & < 1024 px viewport guard", () => {
  test("initial load at 1023 px shows blocking German notice and disables workspace", async ({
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
    await expect(
      page.getByRole("heading", { level: 1, name: "Web DIN Letter" }),
    ).toBeVisible();

    // Shrink back to 1023 px -> blocking notice returns
    await page.setViewportSize({ width: 1023, height: 800 });
    await expect(guard).toBeVisible();
    await expect(workspace).toBeHidden();
    await expect(workspace).toHaveJSProperty("inert", true);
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

  test("keyboard-only tab navigation, step footer controls, AGPL link & WCAG 2.1 AA", async ({
    page,
  }) => {
    /** @type {string[]} */
    const externalRequests = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
        externalRequests.push(request.url());
      }
    });

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("./");

    const addressTab = page.getByRole("tab", { name: "Anschrift" });
    const infoTab = page.getByRole("tab", { name: "Info" });
    const textTab = page.getByRole("tab", { name: "Text" });

    // Initial state: Anschrift active
    await expect(addressTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-tab-slot="address"]')).toBeVisible();
    await expect(page.locator('[data-tab-slot="info"]')).toBeHidden();
    await expect(page.locator('[data-tab-slot="text"]')).toBeHidden();

    // Keyboard navigation on tablist: ArrowRight, ArrowRight, ArrowRight (wrap), End, Home, ArrowLeft (wrap)
    await addressTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(infoTab).toBeFocused();
    await expect(infoTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-tab-slot="info"]')).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(textTab).toBeFocused();
    await expect(textTab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-tab-slot="text"]')).toBeVisible();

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

    // Step footer navigation via keyboard (back to Tab 1 first)
    await page.keyboard.press("Home");
    await expect(addressTab).toBeFocused();

    // Tab 1 -> Tab 2 via "Zum Informationsblock"
    const toInfoBtn = page.getByRole("button", {
      name: "Zum Informationsblock",
    });
    await toInfoBtn.focus();
    await page.keyboard.press("Enter");
    await expect(infoTab).toHaveAttribute("aria-selected", "true");
    await expect(infoTab).toBeFocused();

    // Tab 2 -> Tab 3 via "Zum Text"
    const toTextBtn = page.getByRole("button", { name: "Zum Text" });
    await toTextBtn.focus();
    await page.keyboard.press("Enter");
    await expect(textTab).toHaveAttribute("aria-selected", "true");
    await expect(textTab).toBeFocused();

    // Tab 3 shows "Informationsblock" back button and "Drucken" action
    const printBtn = page.getByRole("button", { name: "Drucken" });
    await expect(printBtn).toBeVisible();

    // Tab 3 -> Tab 2 via "Informationsblock"
    const backToInfoBtn = page.getByRole("button", {
      name: "Informationsblock",
    });
    await backToInfoBtn.focus();
    await page.keyboard.press("Enter");
    await expect(infoTab).toHaveAttribute("aria-selected", "true");
    await expect(infoTab).toBeFocused();

    // Tab 2 -> Tab 1 via "Anschrift"
    const backToAddressBtn = page.getByRole("button", { name: "Anschrift" });
    await backToAddressBtn.focus();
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

    // Zero third-party requests
    expect(externalRequests).toEqual([]);

    // WCAG 2.1 AA check on the desktop authoring shell
    const axeResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(axeResults.violations).toEqual([]);
  });
});
