// @ts-check

import {
  FORM_B_GEOMETRY,
  getTextAreaBottomLimitMm,
} from "../letter/geometry.js";
import {
  normalizeLineEndings,
  sanitizeSingleLine,
} from "../letter/normalize.js";
import {
  applyCappedTextEdit,
  createLineCounter,
  isPlainEnterKey,
  LimitFeedbackController,
  updateCapacityCounter,
} from "./capacity-guard.js";
import { el } from "./dom.js";
import {
  createSegmentedControl,
  createTextareaField,
  createTextField,
  syncControlValue,
  syncRadios,
} from "./form-fields.js";
import { LetterElement } from "./letter-element.js";

/** @typedef {import('../letter/model.js').Letter} Letter */
/** @typedef {import('../letter/model.js').SubjectTopBlankLines} SubjectTopBlankLines */
/** @typedef {'2' | '3'} SubjectSpacingValue */
/** @typedef {'subject' | 'salutation' | 'complimentaryClose'} TextAreaSingleLineKey */
/** @typedef {TextAreaSingleLineKey | 'letterBody' | 'signerName'} TextAreaAnchorKey */

const REJECTED_TEXT_NOTICE =
  "Maximale Seitenhöhe (1 Seite, y ≤ 277 mm) erreicht. Weitere Eingaben wurden nicht übernommen.";
const TRIMMED_TEXT_NOTICE =
  "Maximale Seitenhöhe (1 Seite, y ≤ 277 mm) erreicht. Der eingefügte Text wurde gekürzt.";
const REJECTED_SPACING_NOTICE =
  "Maximale Seitenhöhe (1 Seite, y ≤ 277 mm) erreicht. Der größere Betreffabstand konnte nicht aktiviert werden. Bitte kürzen Sie zunächst den Text.";
const NEAR_LIMIT_MARGIN_MM = 10;
const RECOVERY_EPSILON_MM = 0.1;

/** @type {readonly { value: SubjectSpacingValue, label: string, ariaLabel: string }[]} */
const SUBJECT_SPACING_OPTIONS = Object.freeze([
  { value: "2", label: "Standard (2)", ariaLabel: "Standard (2 Leerzeilen)" },
  { value: "3", label: "Vertraulich (3)", ariaLabel: "Vertraulich (3 Leerzeilen)" },
]);

/**
 * @param {Letter} letter
 * @param {Partial<Letter['textArea']>} patch
 * @returns {Letter}
 */
function withTextAreaPatch(letter, patch) {
  return {
    ...letter,
    textArea: {
      ...letter.textArea,
      ...patch,
    },
  };
}

/**
 * @param {Letter} letter
 * @param {string} signerName
 * @returns {Letter}
 */
function withSignerName(letter, signerName) {
  const signers = letter.textArea.signatureBlock.signers;
  const first = signers[0] ?? { prefix: "", name: "", role: "" };
  return withTextAreaPatch(letter, {
    signatureBlock: {
      ...letter.textArea.signatureBlock,
      signers: [{ ...first, name: signerName }, ...signers.slice(1)],
    },
  });
}

/**
 * Light-DOM authoring form component for the `Text` tab (`DOM-023` M1 core):
 * `Betreff` (`DOM-010`) + sensitive-subject spacing, `Anrede` (`DOM-011`),
 * `Brieftext` (`DOM-012`), `Grußformel` (`DOM-013`), and signer name (`DOM-014`),
 * enforcing the DIN 5008 single-page vertical capacity guardrail (`y <= 277 mm`)
 * (REQ-005, REQ-010, REQ-012, REQ-013, NFR-003, DES-002).
 */
export class TextTab extends LetterElement {
  /** @type {Map<TextAreaSingleLineKey, HTMLInputElement>} */
  #singleLineInputs = new Map();

  /** @type {Map<SubjectSpacingValue, HTMLInputElement>} */
  #spacingRadios = new Map();

  /** @type {HTMLTextAreaElement | null} */
  #bodyTextarea = null;

  /** @type {HTMLInputElement | null} */
  #signerNameInput = null;

  /** @type {HTMLSpanElement | null} */
  #counterEl = null;

  /** @type {LimitFeedbackController | null} */
  #feedback = null;

  /** @type {number | null} */
  #noticeBottomMm = null;

  /** @override */
  get watchFonts() {
    return true;
  }

  /** @override */
  buildDom() {
    const counter = createLineCounter("textArea");
    const feedback = new LimitFeedbackController("textArea", "textArea");
    this.#counterEl = counter;
    this.#feedback = feedback;

    const singleLine = (
      /** @type {TextAreaSingleLineKey} */ key,
      /** @type {string} */ id,
      /** @type {string} */ label,
      /** @type {string} */ placeholder,
    ) => {
      const { wrapper, input } = createTextField({
        id,
        label,
        placeholder,
        onInput: (control) => this.#handleSingleLineField(key, control),
      });
      this.#singleLineInputs.set(key, input);
      feedback.setAnchor(key, wrapper);
      return wrapper;
    };

    const subjectField = singleLine(
      "subject",
      "text-subject",
      "Betreff",
      "z. B. Kündigung meines Vertrags",
    );
    const spacingControl = createSegmentedControl({
      name: "text-subject-spacing",
      idPrefix: "text-subject-spacing",
      labelledBy: "text-subject-spacing-label",
      options: SUBJECT_SPACING_OPTIONS,
      compact: true,
      onChange: (value) => this.#handleSubjectSpacingChange(value),
    });
    this.#spacingRadios = spacingControl.radios;

    subjectField.append(
      el(
        "div",
        { className: "form-subrow" },
        el("span", {
          id: "text-subject-spacing-label",
          className: "form-subrow__label",
          text: "Abstand oben",
        }),
        spacingControl.group,
      ),
    );

    const salutationField = singleLine(
      "salutation",
      "text-salutation",
      "Anrede",
      "z. B. Sehr geehrte Damen und Herren,",
    );

    const bodyField = createTextareaField({
      id: "text-body",
      label: "Brieftext",
      rows: 8,
      placeholder: "Ihr Brieftext …",
      onInput: (textarea) => this.#handleLetterBodyInput(textarea),
      onKeyDown: (event, textarea) => this.#handleBodyKeyDown(event, textarea),
    });
    this.#bodyTextarea = bodyField.textarea;
    feedback.setAnchor("letterBody", bodyField.wrapper);

    const closeField = singleLine(
      "complimentaryClose",
      "text-complimentary-close",
      "Grußformel",
      "z. B. Mit freundlichen Grüßen",
    );

    const signerField = createTextField({
      id: "text-signer-name",
      label: "Angaben zum Unterzeichnenden",
      placeholder: "z. B. Max Mustermann",
      onInput: (input) => this.#handleSignerNameInput(input),
    });
    this.#signerNameInput = signerField.input;
    feedback.setAnchor("signerName", signerField.wrapper);

    this.replaceChildren(
      el(
        "div",
        { className: "form-stack" },
        el(
          "div",
          { className: "form-tab-header" },
          el("h2", { className: "form-tab-header__title", text: "Textfeld" }),
          counter,
        ),
        el(
          "div",
          { className: "form-section" },
          subjectField,
          salutationField,
          bodyField.wrapper,
          feedback.element,
        ),
        el(
          "div",
          { className: "form-section" },
          closeField,
          signerField.wrapper,
        ),
      ),
    );
  }

  /**
   * @override
   * @param {Letter} letter
   */
  sync(letter) {
    const { textArea } = letter;
    for (const [key, input] of this.#singleLineInputs) {
      syncControlValue(input, textArea[key]);
    }
    syncRadios(this.#spacingRadios, textArea.subjectTopBlankLines === 3 ? "3" : "2");
    syncControlValue(this.#bodyTextarea, textArea.letterBody);
    syncControlValue(this.#signerNameInput, textArea.signatureBlock.signers[0]?.name ?? "");

    if (this.#noticeBottomMm !== null && this.sheet) {
      const currentBottomMm = this.sheet.measureSinglePageFit(letter).bottomMm;
      if (currentBottomMm < this.#noticeBottomMm - RECOVERY_EPSILON_MM) {
        this.#clearLimitNotice();
      }
    }

    this.#feedback?.render();
    this.#updateCounter(letter);
  }

  /**
   * @override
   * @param {Letter} letter
   */
  onMetricsReady(letter) {
    this.#updateCounter(letter);
  }

  /**
   * @param {TextAreaSingleLineKey} fieldKey
   * @param {HTMLInputElement} input
   */
  #handleSingleLineField(fieldKey, input) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const allowedBottomMm = this.#getAllowedBottomMm(letter);

    applyCappedTextEdit({
      control: input,
      prevRaw: letter.textArea[fieldKey],
      nextRaw: sanitizeSingleLine(input.value),
      fits: (raw) =>
        this.#fitsCandidate(withTextAreaPatch(letter, { [fieldKey]: raw }), allowedBottomMm),
      onAccept: (accepted) => {
        this.#clearLimitNotice();
        this.#commitTextAreaPatch({ [fieldKey]: accepted });
      },
      onReject: (accepted, wasTrimmed) => {
        const effectiveLetter = wasTrimmed
          ? withTextAreaPatch(letter, { [fieldKey]: accepted })
          : letter;
        this.#showLimitNotice(
          effectiveLetter,
          input,
          wasTrimmed ? TRIMMED_TEXT_NOTICE : REJECTED_TEXT_NOTICE,
          fieldKey,
        );
        if (wasTrimmed) {
          this.#commitTextAreaPatch({ [fieldKey]: accepted });
        }
      },
    });
  }

  /** @param {SubjectSpacingValue} value */
  #handleSubjectSpacingChange(value) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    /** @type {SubjectTopBlankLines} */
    const nextBlankLines = value === "3" ? 3 : 2;
    if (letter.textArea.subjectTopBlankLines === nextBlankLines) return;

    const candidate = withTextAreaPatch(letter, { subjectTopBlankLines: nextBlankLines });
    if (
      nextBlankLines > letter.textArea.subjectTopBlankLines &&
      !this.#fitsCandidate(candidate, this.#getAllowedBottomMm(letter))
    ) {
      syncRadios(this.#spacingRadios, letter.textArea.subjectTopBlankLines === 3 ? "3" : "2");
      this.#showLimitNotice(letter, null, REJECTED_SPACING_NOTICE, "subject");
      return;
    }

    this.#clearLimitNotice();
    this.#commitTextAreaPatch({ subjectTopBlankLines: nextBlankLines });
  }

  /**
   * Prevents plain `Enter` from splitting a line or opening an unusable trailing line
   * past `y = 277 mm` (accounting for `normalizeLetterBody` trimming trailing newlines).
   *
   * @param {KeyboardEvent} event
   * @param {HTMLTextAreaElement} textarea
   */
  #handleBodyKeyDown(event, textarea) {
    if (!isPlainEnterKey(event) || !this.store || !this.sheet) return;
    const letter = this.store.getLetter();
    const allowedBottomMm = this.#getAllowedBottomMm(letter);
    const value = normalizeLineEndings(textarea.value);
    const start = textarea.selectionStart ?? value.length;
    const end = textarea.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const after = value.slice(end);

    let wouldOverflow = !this.#fitsCandidate(
      withTextAreaPatch(letter, { letterBody: `${before}\n${after}` }),
      allowedBottomMm,
    );

    if (!wouldOverflow) {
      const currentLineBefore = before.slice(before.lastIndexOf("\n") + 1);
      const afterLineEnd = after.indexOf("\n");
      const currentLineAfter = afterLineEnd === -1 ? after : after.slice(0, afterLineEnd);
      if (
        after.trim() === "" ||
        currentLineBefore.trim() === "" ||
        currentLineAfter.trim() === ""
      ) {
        wouldOverflow = !this.#fitsCandidate(
          withTextAreaPatch(letter, { letterBody: `${before}\nX${after}` }),
          allowedBottomMm,
        );
      }
    }

    if (wouldOverflow) {
      event.preventDefault();
      this.#showLimitNotice(letter, textarea, REJECTED_TEXT_NOTICE, "letterBody");
    }
  }

  /** @param {HTMLTextAreaElement} textarea */
  #handleLetterBodyInput(textarea) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const allowedBottomMm = this.#getAllowedBottomMm(letter);

    applyCappedTextEdit({
      control: textarea,
      prevRaw: letter.textArea.letterBody,
      nextRaw: normalizeLineEndings(textarea.value),
      fits: (raw) =>
        this.#fitsCandidate(withTextAreaPatch(letter, { letterBody: raw }), allowedBottomMm),
      trimAccepted: (raw) => raw.replace(/\n+$/, ""),
      onAccept: (accepted) => {
        this.#clearLimitNotice();
        this.#commitTextAreaPatch({ letterBody: accepted });
      },
      onReject: (accepted, wasTrimmed) => {
        const effectiveLetter = wasTrimmed
          ? withTextAreaPatch(letter, { letterBody: accepted })
          : letter;
        this.#showLimitNotice(
          effectiveLetter,
          textarea,
          wasTrimmed ? TRIMMED_TEXT_NOTICE : REJECTED_TEXT_NOTICE,
          "letterBody",
        );
        if (wasTrimmed) {
          this.#commitTextAreaPatch({ letterBody: accepted });
        }
      },
    });
  }

  /** @param {HTMLInputElement} input */
  #handleSignerNameInput(input) {
    if (!this.store) return;
    const letter = this.store.getLetter();
    const allowedBottomMm = this.#getAllowedBottomMm(letter);
    const prevName = letter.textArea.signatureBlock.signers[0]?.name ?? "";

    applyCappedTextEdit({
      control: input,
      prevRaw: prevName,
      nextRaw: sanitizeSingleLine(input.value),
      fits: (raw) => this.#fitsCandidate(withSignerName(letter, raw), allowedBottomMm),
      onAccept: (accepted) => {
        this.#clearLimitNotice();
        this.#commitSignerName(accepted);
      },
      onReject: (accepted, wasTrimmed) => {
        const effectiveLetter = wasTrimmed ? withSignerName(letter, accepted) : letter;
        this.#showLimitNotice(
          effectiveLetter,
          input,
          wasTrimmed ? TRIMMED_TEXT_NOTICE : REJECTED_TEXT_NOTICE,
          "signerName",
        );
        if (wasTrimmed) {
          this.#commitSignerName(accepted);
        }
      },
    });
  }

  /**
   * @param {Letter} letter
   * @returns {number}
   */
  #getAllowedBottomMm(letter) {
    if (!this.sheet) return getTextAreaBottomLimitMm(FORM_B_GEOMETRY);
    const fit = this.sheet.measureSinglePageFit(letter);
    return Math.max(fit.maxBottomMm, fit.bottomMm);
  }

  /**
   * @param {Letter} candidate
   * @param {number} allowedBottomMm
   * @returns {boolean}
   */
  #fitsCandidate(candidate, allowedBottomMm) {
    if (!this.sheet) return true;
    return this.sheet.measureSinglePageFit(candidate).bottomMm <= allowedBottomMm;
  }

  /**
   * @param {Letter} letter
   * @param {HTMLInputElement | HTMLTextAreaElement | null} control
   * @param {string} text
   * @param {TextAreaAnchorKey} anchorKey
   */
  #showLimitNotice(letter, control, text, anchorKey) {
    const fit = this.sheet?.measureSinglePageFit(letter) ?? null;
    this.#noticeBottomMm = fit ? fit.bottomMm : null;
    this.#feedback?.show(control, text, this.sheet, anchorKey);
    this.#updateCounter(letter);
  }

  #clearLimitNotice() {
    this.#noticeBottomMm = null;
    this.#feedback?.clear();
  }

  /** @param {Partial<Letter['textArea']>} patch */
  #commitTextAreaPatch(patch) {
    this.store?.updateLetter((current) => withTextAreaPatch(current, patch));
  }

  /** @param {string} signerName */
  #commitSignerName(signerName) {
    this.store?.updateLetter((current) => {
      const prev = current.textArea.signatureBlock.signers[0]?.name ?? "";
      return prev === signerName ? current : withSignerName(current, signerName);
    });
  }

  /** @param {Letter} letter */
  #updateCounter(letter) {
    if (!this.sheet) return;
    const fit = this.sheet.measureSinglePageFit(letter);
    const availableMm = Math.round(fit.availableTextHeightMm);
    const usedMm = Math.min(availableMm, Math.round(fit.textAreaHeightMm));
    const remainingMm = fit.maxBottomMm - fit.bottomMm;

    updateCapacityCounter(this.#counterEl, `${usedMm} / ${availableMm} mm`, {
      tone: this.#feedback?.active
        ? "danger"
        : remainingMm <= NEAR_LIMIT_MARGIN_MM
          ? "warning"
          : "neutral",
      title: "Nutzbare Textfeld-Höhe bis zur DIN-5008-Untergrenze (y ≤ 277 mm)",
    });
  }
}
