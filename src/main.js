// @ts-check

import {
  AuthoringSidebar,
  registerAuthoringSidebar,
} from "./components/authoring-sidebar.js";
import { registerUiButton } from "./components/ui-button.js";
import { registerUiTabs } from "./components/ui-tabs.js";
import { registerViewportGuard } from "./components/viewport-guard.js";
import { createDefaultLetter } from "./letter/model.js";
import { createLetterStore } from "./store.js";
import { formatLocalIsoDate } from "./utils/date.js";

function bootstrap() {
  registerUiButton();
  registerUiTabs();
  registerAuthoringSidebar();
  registerViewportGuard();

  const initialLetter = createDefaultLetter(formatLocalIsoDate(new Date()));
  const store = createLetterStore(initialLetter);

  const sidebar = document.querySelector("authoring-sidebar");
  if (sidebar instanceof AuthoringSidebar) {
    sidebar.store = store;
  }
}

bootstrap();
