// @ts-check

import { AddressTab } from "./components/address-tab.js";
import { AuthoringSidebar } from "./components/authoring-sidebar.js";
import { defineElement } from "./components/dom.js";
import { EndorsementsField } from "./components/endorsements-field.js";
import { InfoTab } from "./components/info-tab.js";
import { LetterSheet } from "./components/letter-sheet.js";
import { RecipientAddressFields } from "./components/recipient-address-fields.js";
import { ReturnAddressField } from "./components/return-address-field.js";
import { SenderSection } from "./components/sender-section.js";
import { TextTab } from "./components/text-tab.js";
import { UiButton } from "./components/ui-button.js";
import { UiTabs } from "./components/ui-tabs.js";
import { ViewportGuard } from "./components/viewport-guard.js";
import { createDefaultLetter } from "./letter/model.js";
import { bindPrintController } from "./print.js";
import { createLetterStore } from "./store.js";
import { formatLocalIsoDate } from "./utils/date.js";

/** @type {readonly (readonly [string, CustomElementConstructor])[]} */
const CUSTOM_ELEMENTS = [
  ["ui-button", UiButton],
  ["ui-tabs", UiTabs],
  ["sender-section", SenderSection],
  ["return-address-field", ReturnAddressField],
  ["endorsements-field", EndorsementsField],
  ["recipient-address-fields", RecipientAddressFields],
  ["address-tab", AddressTab],
  ["info-tab", InfoTab],
  ["text-tab", TextTab],
  ["authoring-sidebar", AuthoringSidebar],
  ["letter-sheet", LetterSheet],
  ["viewport-guard", ViewportGuard],
];

/** @type {readonly (readonly [import('./components/authoring-sidebar.js').AuthoringTabId, string, boolean])[]} */
const TAB_MOUNTS = [
  ["address", "address-tab", true],
  ["info", "info-tab", true],
  ["text", "text-tab", true],
];

function bootstrap() {
  for (const [tag, ctor] of CUSTOM_ELEMENTS) {
    defineElement(tag, ctor);
  }

  const store = createLetterStore(
    createDefaultLetter(formatLocalIsoDate(new Date())),
  );
  const sidebar = document.querySelector("authoring-sidebar");
  const sheet = document.querySelector("letter-sheet");
  const letterSheet = sheet instanceof LetterSheet ? sheet : null;

  if (letterSheet) letterSheet.store = store;

  if (sidebar instanceof AuthoringSidebar) {
    sidebar.store = store;
    for (const [tabId, tag, needsSheet] of TAB_MOUNTS) {
      const panel = sidebar.getTabPanel(tabId);
      if (!panel) continue;
      const tab = /** @type {AddressTab | InfoTab | TextTab} */ (
        document.createElement(tag)
      );
      tab.store = store;
      if (needsSheet && letterSheet && "sheet" in tab) {
        tab.sheet = letterSheet;
      }
      panel.replaceChildren(tab);
    }
  }

  bindPrintController({
    getLetter: () => store.getLetter(),
    requestTarget: sidebar ?? document,
  });
}

bootstrap();
