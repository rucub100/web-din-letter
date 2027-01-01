// @ts-check

import { DEFAULT_FONT_ID } from "./fonts.js";
import { TYPOGRAPHY_RULES } from "./geometry.js";
import { isValidOptionalIsoDate } from "./normalize.js";

export { formatLocalIsoDate } from "../utils/date.js";

/**
 * @typedef {import('./types.js').DocumentTemplate} DocumentTemplate
 * @typedef {import('./types.js').FontFamilyId} FontFamilyId
 * @typedef {import('./types.js').BaseFontSizePt} BaseFontSizePt
 * @typedef {'·' | ','} ReturnAddressDelimiter
 * @typedef {2 | 3} SubjectTopBlankLines
 * @typedef {'inline' | 'aboveSignature'} RepresentationPrefixPosition
 * @typedef {'pageOfTotal' | 'ellipsisAndDashes'} PageNumberingFormat
 *
 * @typedef {{ mode: 'off' }} ReturnAddressOff
 * @typedef {{ mode: 'auto', delimiter: ReturnAddressDelimiter }} ReturnAddressAuto
 * @typedef {{ mode: 'custom', text: string }} ReturnAddressCustom
 * @typedef {ReturnAddressOff | ReturnAddressAuto | ReturnAddressCustom} ReturnAddress
 *
 * @typedef {{
 *   mode: 'domestic',
 *   addresseeLines: string[],
 *   district: string,
 *   streetOrPoBox: string,
 *   postalCode: string,
 *   city: string,
 * }} DomesticRecipientAddress
 * @typedef {{ mode: 'international', lines: string[], country: string }} InternationalRecipientAddress
 * @typedef {DomesticRecipientAddress | InternationalRecipientAddress} RecipientAddressZone
 *
 * @typedef {{ label: string, value: string }} InformationBlockEntry
 * @typedef {{ entries: InformationBlockEntry[] }} InformationBlockGroup
 * @typedef {{
 *   yourReference: string,
 *   yourMessageDate: string,
 *   ourReference: string,
 *   ourMessageDate: string,
 * }} ReferenceCodes
 * @typedef {{ name: string, phone: string, fax: string, email: string }} ContactDetails
 * @typedef {{
 *   mode: 'standard',
 *   referenceCodes: ReferenceCodes,
 *   contactDetails: ContactDetails,
 *   date: string,
 * }} StandardInformationBlock
 * @typedef {{ mode: 'custom', groups: InformationBlockGroup[] }} CustomInformationBlock
 * @typedef {StandardInformationBlock | CustomInformationBlock} InformationBlock
 *
 * @typedef {{ prefix: string, name: string, role: string }} Signer
 * @typedef {{ fontFamily: FontFamilyId, baseFontSizePt: BaseFontSizePt, lineHeightFactor: number }} LetterTypography
 * @typedef {{ foldMarks: boolean, punchMark: boolean }} PageMarks
 * @typedef {{ format: PageNumberingFormat }} PageNumbering
 * @typedef {{
 *   name: string,
 *   additionalLines: string[],
 *   streetOrPoBox: string,
 *   postalCode: string,
 *   city: string,
 * }} Sender
 * @typedef {{ returnAddress: ReturnAddress, endorsements: string[] }} EndorsementZone
 * @typedef {{ endorsementZone: EndorsementZone, recipientAddressZone: RecipientAddressZone }} AddressField
 * @typedef {{
 *   companyName: string,
 *   handwrittenSignature: boolean,
 *   signatureSpaceLines: number,
 *   prefixPosition: RepresentationPrefixPosition,
 *   signers: Signer[],
 * }} SignatureBlock
 * @typedef {{ boldHeading: boolean, items: string[] }} NoteList
 * @typedef {{
 *   subject: string,
 *   subjectBold: boolean,
 *   subjectTopBlankLines: SubjectTopBlankLines,
 *   salutation: string,
 *   letterBody: string,
 *   complimentaryClose: string,
 *   signatureBlock: SignatureBlock,
 *   enclosureNote: NoteList,
 *   distributionNote: NoteList,
 * }} TextArea
 * @typedef {{
 *   schemaVersion: 1,
 *   documentTemplate: DocumentTemplate,
 *   typography: LetterTypography,
 *   pageMarks: PageMarks,
 *   pageNumbering: PageNumbering,
 *   sender: Sender,
 *   addressField: AddressField,
 *   informationBlock: InformationBlock,
 *   textArea: TextArea,
 * }} Letter
 */

/**
 * Pure factory for a default v1 Letter (no DOM or system-clock dependency).
 *
 * @param {string} todayIsoDate Local ISO date (`YYYY-MM-DD`) or `''`.
 * @returns {Letter}
 */
export function createDefaultLetter(todayIsoDate) {
  if (!isValidOptionalIsoDate(todayIsoDate)) {
    throw new RangeError(
      `Expected empty string or valid ISO calendar date (YYYY-MM-DD), got: ${todayIsoDate}`,
    );
  }
  return {
    schemaVersion: 1,
    documentTemplate: "formB",
    typography: {
      fontFamily: DEFAULT_FONT_ID,
      baseFontSizePt: TYPOGRAPHY_RULES.defaultBaseFontSizePt,
      lineHeightFactor: TYPOGRAPHY_RULES.minLineHeightFactor,
    },
    pageMarks: { foldMarks: true, punchMark: true },
    pageNumbering: { format: "pageOfTotal" },
    sender: {
      name: "",
      additionalLines: [],
      streetOrPoBox: "",
      postalCode: "",
      city: "",
    },
    addressField: {
      endorsementZone: {
        returnAddress: { mode: "auto", delimiter: "·" },
        endorsements: [],
      },
      recipientAddressZone: {
        mode: "domestic",
        addresseeLines: [],
        district: "",
        streetOrPoBox: "",
        postalCode: "",
        city: "",
      },
    },
    informationBlock: {
      mode: "standard",
      referenceCodes: {
        yourReference: "",
        yourMessageDate: "",
        ourReference: "",
        ourMessageDate: "",
      },
      contactDetails: { name: "", phone: "", fax: "", email: "" },
      date: todayIsoDate,
    },
    textArea: {
      subject: "",
      subjectBold: true,
      subjectTopBlankLines: 2,
      salutation: "",
      letterBody: "",
      complimentaryClose: "Mit freundlichen Grüßen",
      signatureBlock: {
        companyName: "",
        handwrittenSignature: true,
        signatureSpaceLines: TYPOGRAPHY_RULES.textAreaBlankLines.minSignatureSpace,
        prefixPosition: "inline",
        signers: [{ prefix: "", name: "", role: "" }],
      },
      enclosureNote: { boldHeading: true, items: [] },
      distributionNote: { boldHeading: true, items: [] },
    },
  };
}
