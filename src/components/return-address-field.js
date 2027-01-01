// @ts-check

import { TYPOGRAPHY_RULES } from "../letter/geometry.js";
import {
  projectEndorsements,
  projectReturnAddress,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import {
  applyCappedTextEdit,
  LimitFeedbackController,
  restoreControlValueWithCaret,
} from "./capacity-guard.js";
import { el } from "./dom.js";
import {
  createSegmentedControl,
  createTextField,
  syncControlValue,
  syncRadios,
} from "./form-fields.js";
import { LetterElement } from "./letter-element.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').ReturnAddress} ReturnAddress */
/** @typedef {import('../letter/model.js').ReturnAddressDelimiter} ReturnAddressDelimiter */
/** @typedef {import('./capacity-guard.js').InlineNotice} InlineNotice */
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
export class ReturnAddressField extends LetterElement {
  /** @type {ReturnAddressDelimiter} */
  #lastAutoDelimiter = "·";

  /** @type {string} */
  #lastCustomText = "";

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

  /** @type {LimitFeedbackController | null} */
  #feedback = null;

  /** @override */
  get watchFonts() {
    return true;
  }

  /** @override */
  buildDom() {
    const modeControl = createSegmentedControl({
      name: "return-address-mode",
      idPrefix: "return-address-mode",
      labelledBy: "return-address-mode-label",
      options: RETURN_ADDRESS_MODES,
      onChange: (mode) => this.#handleModeChange(mode),
    });
    const autoPreview = createTextField({
      id: "return-address-auto-preview",
      label: "Automatische Rücksendeangabe",
      placeholder: "Wird aus Absenderangaben erzeugt",
      readOnly: true,
      srOnlyLabel: true,
    });
    const delimiterControl = createSegmentedControl({
      name: "return-address-delimiter",
      idPrefix: "return-address-delimiter",
      labelledBy: "return-address-delimiter-label",
      options: RETURN_ADDRESS_DELIMITERS,
      compact: true,
      onChange: (delimiter) => this.#handleDelimiterChange(delimiter),
    });
    const customField = createTextField({
      id: "return-address-custom",
      label: "Benutzerdefinierte Rücksendeangabe",
      placeholder: "Einzeilige Rücksendeangabe",
      srOnlyLabel: true,
      onInput: (input) => this.#handleCustomInput(input),
    });

    const autoPanel = el(
      "div",
      { className: "form-subpanel", dataset: { returnAddressPanel: "auto" } },
      autoPreview.wrapper,
      el(
        "div",
        { className: "form-subrow" },
        el("span", {
          id: "return-address-delimiter-label",
          className: "form-subrow__label",
          text: "Trennzeichen",
        }),
        delimiterControl.group,
      ),
    );
    const customPanel = el(
      "div",
      {
        className: "form-subpanel",
        dataset: { returnAddressPanel: "custom" },
        hidden: true,
      },
      customField.wrapper,
    );
    const feedback = new LimitFeedbackController("returnAddress", "endorsementZone");

    this.#modeRadios = modeControl.radios;
    this.#delimiterRadios = delimiterControl.radios;
    this.#autoPanel = autoPanel;
    this.#autoPreviewInput = autoPreview.input;
    this.#customPanel = customPanel;
    this.#customInput = customField.input;
    this.#feedback = feedback;

    this.replaceChildren(
      el(
        "div",
        { className: "form-field" },
        el(
          "div",
          { className: "form-field__header" },
          el("span", {
            id: "return-address-mode-label",
            className: "form-field__label",
            text: "Rücksendeangabe",
          }),
          modeControl.group,
        ),
        autoPanel,
        customPanel,
        feedback.element,
      ),
    );
  }

  /**
   * @override
   * @param {Letter} letter
   */
  sync(letter) {
    const { returnAddress, endorsements } = letter.addressField.endorsementZone;

    if (returnAddress.mode === "auto") {
      this.#lastAutoDelimiter = returnAddress.delimiter;
    } else if (returnAddress.mode === "custom") {
      this.#lastCustomText = returnAddress.text;
    } else if (
      this.#countEndorsementVisualLines(endorsements) <
      TYPOGRAPHY_RULES.endorsementZone.maxLines
    ) {
      this.#feedback?.clear();
    }

    syncRadios(this.#modeRadios, returnAddress.mode);
    syncRadios(this.#delimiterRadios, this.#lastAutoDelimiter);
    if (this.#autoPanel) this.#autoPanel.hidden = returnAddress.mode !== "auto";
    if (this.#customPanel) this.#customPanel.hidden = returnAddress.mode !== "custom";

    syncControlValue(
      this.#autoPreviewInput,
      projectReturnAddress(letter.sender, {
        mode: "auto",
        delimiter: this.#lastAutoDelimiter,
      }),
    );
    if (returnAddress.mode === "custom") {
      syncControlValue(this.#customInput, returnAddress.text);
    }

    this.#renderNotice(letter);
  }

  /**
   * @override
   * @param {Letter} letter
   */
  onMetricsReady(letter) {
    this.#renderNotice(letter);
  }

  /** @param {ReturnAddressMode} nextMode */
  #handleModeChange(nextMode) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const { returnAddress: current, endorsements } = letter.addressField.endorsementZone;
    if (current.mode === nextMode) return;

    const atCap =
      this.#countEndorsementVisualLines(endorsements) >=
      TYPOGRAPHY_RULES.endorsementZone.maxLines;
    const candidateAuto =
      nextMode === "auto"
        ? projectReturnAddress(letter.sender, {
            mode: "auto",
            delimiter: this.#lastAutoDelimiter,
          })
        : "";

    if ((nextMode === "auto" && candidateAuto !== "" && atCap) || (nextMode === "custom" && atCap)) {
      syncRadios(this.#modeRadios, current.mode);
      this.#feedback?.setNotice({
        tone: "danger",
        text:
          nextMode === "custom"
            ? "Die benutzerdefinierte Rücksendeangabe kann nicht aktiviert werden, da bereits alle 5 Zeilen der Zusatz- und Vermerkzone belegt sind. Bitte kürzen Sie zunächst die Zusätze und Vermerke."
            : "Die Rücksendeangabe kann nicht aktiviert werden, da bereits alle 5 Zeilen der Zusatz- und Vermerkzone belegt sind. Bitte kürzen Sie zunächst die Zusätze und Vermerke.",
      });
      this.#renderNotice(letter);
      return;
    }

    this.#feedback?.clear();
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
    if (!this.store) return;
    this.#lastAutoDelimiter = delimiter;
    const current = this.store.getLetter().addressField.endorsementZone.returnAddress;
    if (current.mode === "auto" && current.delimiter !== delimiter) {
      this.#commitReturnAddress({ mode: "auto", delimiter });
    }
  }

  /** @param {HTMLInputElement} input */
  #handleCustomInput(input) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const { returnAddress: current, endorsements } = letter.addressField.endorsementZone;
    const prevText = current.mode === "custom" ? current.text : "";
    const nextText = sanitizeSingleLine(input.value);

    if (
      nextText !== prevText &&
      nextText.trim() !== "" &&
      this.#countEndorsementVisualLines(endorsements) >=
        TYPOGRAPHY_RULES.endorsementZone.maxLines
    ) {
      restoreControlValueWithCaret(input, prevText, nextText, prevText);
      this.#feedback?.show(
        input,
        "Die Rücksendeangabe passt nicht mehr in die Zusatz- und Vermerkzone, da bereits alle 5 Zeilen belegt sind.",
        this.sheet,
      );
      return;
    }

    applyCappedTextEdit({
      control: input,
      prevRaw: prevText,
      nextRaw: nextText,
      fits: (candidate) => this.#measureReturnAddressFit(candidate).fits,
      onAccept: (accepted) => {
        this.#lastCustomText = accepted;
        this.#feedback?.clear();
        this.#commitReturnAddress({ mode: "custom", text: accepted });
      },
      onReject: (accepted, wasTrimmed) => {
        this.#lastCustomText = accepted;
        this.#feedback?.show(
          input,
          wasTrimmed
            ? "Die Rücksendeangabe überschreitet auch bei 6 pt die Breite von 80 mm. Der eingefügte Text wurde gekürzt."
            : "Die Rücksendeangabe überschreitet auch bei 6 pt die Breite von 80 mm. Weitere Eingaben wurden nicht übernommen.",
          this.sheet,
        );
        if (wasTrimmed) {
          this.#commitReturnAddress({ mode: "custom", text: accepted });
        }
      },
    });
  }

  /** @param {ReturnAddress} nextReturnAddress */
  #commitReturnAddress(nextReturnAddress) {
    this.store?.updateLetter((current) => ({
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
  #renderNotice(letter) {
    const { returnAddress, endorsements } = letter.addressField.endorsementZone;
    /** @type {InlineNotice | null} */
    let activeNotice = this.#feedback?.notice ?? null;

    if (returnAddress.mode === "auto") {
      const autoText = projectReturnAddress(letter.sender, returnAddress);
      if (
        autoText !== "" &&
        this.#countEndorsementVisualLines(endorsements) >=
          TYPOGRAPHY_RULES.endorsementZone.maxLines
      ) {
        activeNotice = {
          tone: "warning",
          text: "Die Rücksendeangabe wird ausgeblendet, da bereits alle 5 Zeilen durch Zusätze und Vermerke belegt sind.",
        };
      } else if (autoText !== "" && !this.#measureReturnAddressFit(autoText).fits) {
        activeNotice = {
          tone: "warning",
          text: "Die automatische Rücksendeangabe überschreitet auch bei 6 pt die Breite von 80 mm und wird in der Vorschau gekürzt.",
        };
      }
    }

    this.#feedback?.render(activeNotice);
  }

  /**
   * @param {string} text
   * @returns {import('./sheet-measure.js').SingleLineFitResult}
   */
  #measureReturnAddressFit(text) {
    return this.sheet
      ? this.sheet.measureReturnAddressFit(text)
      : { fontSizePt: TYPOGRAPHY_RULES.endorsementZone.fontSizePt, fits: true };
  }

  /**
   * @param {readonly string[]} lines
   * @returns {number}
   */
  #countEndorsementVisualLines(lines) {
    const projected = projectEndorsements(lines);
    return this.sheet
      ? this.sheet.countEndorsementVisualLines(projected)
      : projected.length;
  }
}
