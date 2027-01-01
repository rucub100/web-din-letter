// @ts-check

import { AddressTab, registerAddressTab } from "./components/address-tab.js";
import {
  AuthoringSidebar,
  registerAuthoringSidebar,
} from "./components/authoring-sidebar.js";
import { InfoTab, registerInfoTab } from "./components/info-tab.js";
import { LetterSheet, registerLetterSheet } from "./components/letter-sheet.js";
import { registerTextTab, TextTab } from "./components/text-tab.js";
import { registerUiButton } from "./components/ui-button.js";
import { registerUiTabs } from "./components/ui-tabs.js";
import { registerViewportGuard } from "./components/viewport-guard.js";
import { createDefaultLetter } from "./letter/model.js";
import { createLetterStore } from "./store.js";
import { formatLocalIsoDate } from "./utils/date.js";

function bootstrap() {
  registerUiButton();
  registerUiTabs();
  registerAddressTab();
  registerInfoTab();
  registerTextTab();
  registerAuthoringSidebar();
  registerLetterSheet();
  registerViewportGuard();

  const initialLetter = createDefaultLetter(formatLocalIsoDate(new Date()));
  const store = createLetterStore(initialLetter);

  const sidebar = document.querySelector("authoring-sidebar");
  const sheet = document.querySelector("letter-sheet");

  if (sheet instanceof LetterSheet) {
    sheet.store = store;
  }

  if (sidebar instanceof AuthoringSidebar) {
    sidebar.store = store;

    const addressPanel = sidebar.getTabPanel("address");
    if (addressPanel) {
      const addressTab = /** @type {AddressTab} */ (
        document.createElement("address-tab")
      );
      addressTab.store = store;
      if (sheet instanceof LetterSheet) {
        addressTab.sheet = sheet;
      }
      addressPanel.replaceChildren(addressTab);
    }

    const infoPanel = sidebar.getTabPanel("info");
    if (infoPanel) {
      const infoTab = /** @type {InfoTab} */ (
        document.createElement("info-tab")
      );
      infoTab.store = store;
      if (sheet instanceof LetterSheet) {
        infoTab.sheet = sheet;
      }
      infoPanel.replaceChildren(infoTab);
    }

    const textPanel = sidebar.getTabPanel("text");
    if (textPanel) {
      const textTab = /** @type {TextTab} */ (
        document.createElement("text-tab")
      );
      textTab.store = store;
      textPanel.replaceChildren(textTab);
    }
  }
}

bootstrap();
