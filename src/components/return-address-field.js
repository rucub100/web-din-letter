// @ts-check

import { TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  projectEndorsements,
  projectReturnAddress,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import {
  createInlineNotice,
  createSegmentedControl,
  createTextField,
  findLongestFittingPrefix,
  restoreControlValueWithCaret,
  setControlLimitState,
  triggerControlShake,
  updateInlineNotice,
} from "./form-controls.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').ReturnAddress} ReturnAddress */
/** @typedef {import('../letter/model.js').ReturnAddressDelimiter} ReturnAddressDelimiter */
/** @typedef {import('../store.js').LetterStore} LetterStore */
/** @typedef {import('./letter-sheet.js').LetterSheet} LetterSheet */
/** @typedef {import('./form-controls.js').InlineNotice} InlineNotice */
/** @typedef {'off' | 'auto' | 'custom'} ReturnAddressMode */

/** @type {readonly { value: ReturnAddressMode, label: string }[]} */
const RETURN_ADDRESS_MODES = Object.freeze([
  { value: "off", label: "Aus" },
  { value: "auto", label: "Auto" },
  { value: "custom", label: "Benutzerdefiniert" },
]);

/** @type {readonly { value: ReturnAddressDelimiter, label: string, ariaLabel: string }[]} */
const RETURN_ADDRESS_DELIMITERS = Object.freeze([
  { value: "·", label: "·", ariaLabel: "Mittelpunkt (·)" },
  { value: ",", label: ",", ariaLabel: "Komma (,)" },
]);

/**
 * Atomic Light-DOM control for DOM-007 (`Rücksendeangabe`):
 * `Aus` / `Auto` (`·` or `,` with live read-only preview) / `Benutzerdefiniert`,
 * enforcing the 80 mm / 6 pt fit guard and 5-line endorsement-zone budget (REQ-007).
 */
export class ReturnAddressField extends HTMLElement {
  /** @type {LetterStore | null} */
  #store = null;

  /** @type {LetterSheet | null} */
  #sheet = null;

  /** @type {boolean} */
  #initialized = false;

  /** @type {boolean} */
  #fontsWatchStarted = false;

  /** @type {ReturnAddressDelimiter} */
  #lastAutoDelimiter = "·";

  /** @type {string} */
  #lastCustomText = "";

  /** @type {InlineNotice | null} */
  #transientNotice = null;

  /** @type {Map<ReturnAddressMode, HTMLInputElement>} */
  #modeRadios = new Map();

  /** @type {Map<ReturnAddressDelimiter, HTMLInputElement>} */
  #delimiterRadios = new Map();

  /** @type {HTMLDivElement | null} */
  #autoPanel = null;

  /** @type {HTMLInputElement | null} */
  #autoPreviewInput = null;

  /** @type {HTMLDivElement | null} */
  #customPanel = null;

  /** @type {HTMLInputElement | null} */
  #customInput = null;

  /** @type {HTMLParagraphElement | null} */
  #noticeEl = null;

  /** @param {Event} event */
  #onStoreChange = (event) => {
    const customEvent = /** @type {CustomEvent<{ letter: Letter }>} */ (event);
    this.#syncFromLetter(customEvent.detail.letter);
  };

  /** @returns {LetterStore | null} */
  get store() {
    return this.#store;
  }

  /** @param {LetterStore | null} value */
  set store(value) {
    if (this.#store === value) {
      return;
    }
    this.#detachStore();
    this.#store = value;
    if (this.isConnected) {
      this.#attachStore();
    }
  }

  /** @returns {LetterSheet | null} */
  get sheet() {
    return this.#sheet;
  }

  /** @param {LetterSheet | null} value */
  set sheet(value) {
    this.#sheet = value;
    if (this.isConnected && this.#store) {
      this.#renderNotice(this.#store.getLetter());
    }
  }

  connectedCallback() {
    if (!this.#initialized) {
      this.#buildDom();
      this.#initialized = true;
    }
    this.#attachStore();

    if (!this.#fontsWatchStarted && document.fonts) {
      this.#fontsWatchStarted = true;
      void document.fonts.ready.then(() => {
        if (this.isConnected && this.#store) {
          this.#renderNotice(this.#store.getLetter());
        }
      });
    }
  }

  disconnectedCallback() {
    this.#detachStore();
  }

  #buildDom() {
    const field = document.createElement("div");
    field.className = "form-field";

    const header = document.createElement("div");
    header.className = "form-field__header";

    const modeLabel = document.createElement("span");
    modeLabel.id = "return-address-mode-label";
    modeLabel.className = "form-field__label";
    modeLabel.textContent = "Rücksendeangabe";

    const modeControl = createSegmentedControl({
      name: "return-address-mode",
      idPrefix: "return-address-mode",
      labelledBy: modeLabel.id,
      options: RETURN_ADDRESS_MODES,
      onChange: (mode) => this.#handleModeChange(mode),
    });
    this.#modeRadios = modeControl.radios;
    header.append(modeLabel, modeControl.group);

    // Auto mode subpanel: read-only preview + delimiter selector
    const autoPanel = document.createElement("div");
    autoPanel.className = "form-subpanel";
    autoPanel.dataset["returnAddressPanel"] = "auto";

    const autoPreview = createTextField({
      id: "return-address-auto-preview",
      label: "Automatische Rücksendeangabe",
      placeholder: "Wird aus Absenderangaben erzeugt",
      readOnly: true,
      srOnlyLabel: true,
    });

    const delimiterRow = document.createElement("div");
    delimiterRow.className = "form-subrow";

    const delimiterLabel = document.createElement("span");
    delimiterLabel.id = "return-address-delimiter-label";
    delimiterLabel.className = "form-subrow__label";
    delimiterLabel.textContent = "Trennzeichen";

    const delimiterControl = createSegmentedControl({
      name: "return-address-delimiter",
      idPrefix: "return-address-delimiter",
      labelledBy: delimiterLabel.id,
      options: RETURN_ADDRESS_DELIMITERS,
      compact: true,
      onChange: (delimiter) => this.#handleDelimiterChange(delimiter),
    });
    this.#delimiterRadios = delimiterControl.radios;

    delimiterRow.append(delimiterLabel, delimiterControl.group);
    autoPanel.append(autoPreview.wrapper, delimiterRow);

    // Custom mode subpanel: single-line text input
    const customPanel = document.createElement("div");
    customPanel.className = "form-subpanel";
    customPanel.dataset["returnAddressPanel"] = "custom";
    customPanel.hidden = true;

    const customField = createTextField({
      id: "return-address-custom",
      label: "Benutzerdefinierte Rücksendeangabe",
      placeholder: "Einzeilige Rücksendeangabe",
      srOnlyLabel: true,
      onInput: (input) => this.#handleCustomInput(input),
    });
    customPanel.append(customField.wrapper);

    const notice = createInlineNotice("returnAddress");

    this.#autoPanel = autoPanel;
    this.#autoPreviewInput = autoPreview.input;
    this.#customPanel = customPanel;
    this.#customInput = customField.input;
    this.#noticeEl = notice;

    field.append(header, autoPanel, customPanel, notice);
    this.replaceChildren(field);
  }

  #attachStore() {
    if (!this.#store) {
      return;
    }
    this.#store.addEventListener("change", this.#onStoreChange);
    this.#syncFromLetter(this.#store.getLetter());
  }

  #detachStore() {
    this.#store?.removeEventListener("change", this.#onStoreChange);
  }

  /** @param {ReturnAddressMode} nextMode */
  #handleModeChange(nextMode) {
    if (!this.#store) {
      return;
    }

    const letter = this.#store.getLetter();
    const current = letter.addressField.endorsementZone.returnAddress;
    if (current.mode === nextMode) {
      return;
    }

    const endorsementVisualLines = this.#countEndorsementVisualLines(
      letter.addressField.endorsementZone.endorsements,
    );
    const maxLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;

    if (nextMode === "auto") {
      const candidateAuto = projectReturnAddress(letter.sender, {
        mode: "auto",
        delimiter: this.#lastAutoDelimiter,
      });
      if (candidateAuto !== "" && endorsementVisualLines >= maxLines) {
        this.#restoreModeRadio(current.mode);
        this.#transientNotice = {
          tone: "danger",
          text: "Die Rücksendeangabe kann nicht aktiviert werden, da bereits alle 5 Zeilen der Zusatz- und Vermerkzone belegt sind. Bitte kürzen Sie zunächst die Zusätze und Vermerke.",
        };
        this.#renderNotice(letter);
        return;
      }
    }

    if (nextMode === "custom" && endorsementVisualLines >= maxLines) {
      this.#restoreModeRadio(current.mode);
      this.#transientNotice = {
        tone: "danger",
        text: "Die benutzerdefinierte Rücksendeangabe kann nicht aktiviert werden, da bereits alle 5 Zeilen der Zusatz- und Vermerkzone belegt sind. Bitte kürzen Sie zunächst die Zusätze und Vermerke.",
      };
      this.#renderNotice(letter);
      return;
    }

    this.#transientNotice = null;
    setControlLimitState(this.#customInput, false);

    /** @type {ReturnAddress} */
    const nextReturnAddress =
      nextMode === "off"
        ? { mode: "off" }
        : nextMode === "auto"
          ? { mode: "auto", delimiter: this.#lastAutoDelimiter }
          : { mode: "custom", text: this.#lastCustomText };

    this.#commitReturnAddress(nextReturnAddress);
  }

  /** @param {ReturnAddressDelimiter} delimiter */
  #handleDelimiterChange(delimiter) {
    if (!this.#store) {
      return;
    }

    this.#lastAutoDelimiter = delimiter;
    const current = this.#store.getLetter().addressField.endorsementZone.returnAddress;
    if (current.mode === "auto" && current.delimiter !== delimiter) {
      this.#commitReturnAddress({ mode: "auto", delimiter });
    }
  }

  /** @param {HTMLInputElement} input */
  #handleCustomInput(input) {
    if (!this.#store) {
      return;
    }

    const letter = this.#store.getLetter();
    const current = letter.addressField.endorsementZone.returnAddress;
    const prevText = current.mode === "custom" ? current.text : "";
    const nextText = sanitizeSingleLine(input.value);
    if (nextText === prevText) {
      if (input.value !== nextText) {
        input.value = nextText;
      }
      return;
    }

    const endorsementVisualLines = this.#countEndorsementVisualLines(
      letter.addressField.endorsementZone.endorsements,
    );
    const maxLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;

    if (nextText.trim() !== "" && endorsementVisualLines >= maxLines) {
      restoreControlValueWithCaret(input, prevText, nextText, prevText);
      this.#transientNotice = {
        tone: "danger",
        text: "Die Rücksendeangabe passt nicht mehr in die Zusatz- und Vermerkzone, da bereits alle 5 Zeilen belegt sind.",
      };
      this.#renderNotice(letter);
      setControlLimitState(input, true, this.#noticeEl?.id);
      triggerControlShake(input);
      this.#sheet?.pulseZoneLimit("endorsementZone");
      return;
    }

    if (this.#measureReturnAddressFit(nextText).fits) {
      if (input.value !== nextText) {
        input.value = nextText;
      }
      this.#lastCustomText = nextText;
      this.#transientNotice = null;
      setControlLimitState(input, false);
      this.#commitReturnAddress({ mode: "custom", text: nextText });
      return;
    }

    const prevLen = Array.from(prevText).length;
    const nextLen = Array.from(nextText).length;
    const isBulkAppend =
      prevText === "" ||
      (nextText.startsWith(prevText) && nextLen - prevLen > 1);
    const acceptedText = isBulkAppend
      ? findLongestFittingPrefix(
          nextText,
          prevLen,
          (prefix) => this.#measureReturnAddressFit(prefix).fits,
        )
      : prevText;

    restoreControlValueWithCaret(input, prevText, nextText, acceptedText);
    this.#lastCustomText = acceptedText;
    this.#transientNotice = {
      tone: "danger",
      text:
        acceptedText !== prevText
          ? "Die Rücksendeangabe überschreitet auch bei 6 pt die Breite von 80 mm. Der eingefügte Text wurde gekürzt."
          : "Die Rücksendeangabe überschreitet auch bei 6 pt die Breite von 80 mm. Weitere Eingaben wurden nicht übernommen.",
    };
    setControlLimitState(input, true, this.#noticeEl?.id);
    triggerControlShake(input);
    this.#sheet?.pulseZoneLimit("endorsementZone");

    if (acceptedText !== prevText) {
      this.#commitReturnAddress({ mode: "custom", text: acceptedText });
    } else {
      this.#renderNotice(letter);
    }
  }

  /** @param {ReturnAddress} nextReturnAddress */
  #commitReturnAddress(nextReturnAddress) {
    this.#store?.updateLetter((current) => ({
      ...current,
      addressField: {
        ...current.addressField,
        endorsementZone: {
          ...current.addressField.endorsementZone,
          returnAddress: nextReturnAddress,
        },
      },
    }));
  }

  /** @param {Letter} letter */
  #syncFromLetter(letter) {
    const { returnAddress, endorsements } = letter.addressField.endorsementZone;

    if (returnAddress.mode === "auto") {
      this.#lastAutoDelimiter = returnAddress.delimiter;
    } else if (returnAddress.mode === "custom") {
      this.#lastCustomText = returnAddress.text;
    } else if (
      this.#countEndorsementVisualLines(endorsements) <
      TYPOGRAPHY_RULES.endorsementZone.maxLines
    ) {
      // Clear blocked mode-switch notice once endorsements drop below the 5-line cap.
      this.#transientNotice = null;
    }

    this.#restoreModeRadio(returnAddress.mode);

    for (const [delimiter, radio] of this.#delimiterRadios) {
      radio.checked = delimiter === this.#lastAutoDelimiter;
    }

    if (this.#autoPanel) {
      this.#autoPanel.hidden = returnAddress.mode !== "auto";
    }
    if (this.#customPanel) {
      this.#customPanel.hidden = returnAddress.mode !== "custom";
    }

    if (this.#autoPreviewInput) {
      const autoText = projectReturnAddress(letter.sender, {
        mode: "auto",
        delimiter: this.#lastAutoDelimiter,
      });
      if (this.#autoPreviewInput.value !== autoText) {
        this.#autoPreviewInput.value = autoText;
      }
    }

    if (
      this.#customInput &&
      returnAddress.mode === "custom" &&
      this.#customInput.value !== returnAddress.text
    ) {
      this.#customInput.value = returnAddress.text;
    }

    this.#renderNotice(letter);
  }

  /** @param {ReturnAddressMode} mode */
  #restoreModeRadio(mode) {
    for (const [candidate, radio] of this.#modeRadios) {
      radio.checked = candidate === mode;
    }
  }

  /** @param {Letter} letter */
  #renderNotice(letter) {
    const { returnAddress, endorsements } = letter.addressField.endorsementZone;
    const endorsementVisualLines =
      this.#countEndorsementVisualLines(endorsements);
    const maxLines = TYPOGRAPHY_RULES.endorsementZone.maxLines;

    /** @type {InlineNotice | null} */
    let activeNotice = this.#transientNotice;

    if (returnAddress.mode === "auto") {
      const autoText = projectReturnAddress(letter.sender, returnAddress);
      if (autoText !== "" && endorsementVisualLines >= maxLines) {
        activeNotice = {
          tone: "warning",
          text: "Die Rücksendeangabe wird ausgeblendet, da bereits alle 5 Zeilen durch Zusätze und Vermerke belegt sind.",
        };
      } else if (
        autoText !== "" &&
        !this.#measureReturnAddressFit(autoText).fits
      ) {
        activeNotice = {
          tone: "warning",
          text: "Die automatische Rücksendeangabe überschreitet auch bei 6 pt die Breite von 80 mm und wird in der Vorschau gekürzt.",
        };
      }
    }

    updateInlineNotice(this.#noticeEl, activeNotice);
  }

  /**
   * @param {string} text
   * @returns {import('./sheet-measure.js').SingleLineFitResult}
   */
  #measureReturnAddressFit(text) {
    if (!this.#sheet) {
      return {
        fontSizePt: TYPOGRAPHY_RULES.endorsementZone.fontSizePt,
        fits: true,
      };
    }
    return this.#sheet.measureReturnAddressFit(text);
  }

  /**
   * @param {readonly string[]} lines
   * @returns {number}
   */
  #countEndorsementVisualLines(lines) {
    const projected = projectEndorsements(lines);
    if (!this.#sheet) {
      return projected.length;
    }
    return this.#sheet.countEndorsementVisualLines(projected);
  }
}

export function registerReturnAddressField() {
  if (!customElements.get("return-address-field")) {
    customElements.define("return-address-field", ReturnAddressField);
  }
}
