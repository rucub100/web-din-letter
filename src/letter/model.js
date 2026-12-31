// @ts-check

import { DEFAULT_FONT_ID } from "./fonts.js";
import { TYPOGRAPHY_RULES } from "./geometry.js";
import { isValidOptionalIsoDate } from "./normalize.js";

export { formatLocalIsoDate } from "../utils/date.js";

/** @typedef {import('./types.js').DocumentTemplate} DocumentTemplate */
/** @typedef {import('./types.js').FontFamilyId} FontFamilyId */
/** @typedef {import('./types.js').BaseFontSizePt} BaseFontSizePt */

/** @typedef {'·' | ','} ReturnAddressDelimiter */
/** @typedef {2 | 3} SubjectTopBlankLines */
/** @typedef {'inline' | 'aboveSignature'} RepresentationPrefixPosition */
/** @typedef {'pageOfTotal' | 'ellipsisAndDashes'} PageNumberingFormat */

/**
 * @typedef {Object} ReturnAddressOff
 * @property {'off'} mode
 */

/**
 * @typedef {Object} ReturnAddressAuto
 * @property {'auto'} mode
 * @property {ReturnAddressDelimiter} delimiter
 */

/**
 * @typedef {Object} ReturnAddressCustom
 * @property {'custom'} mode
 * @property {string} text
 */

/** @typedef {ReturnAddressOff | ReturnAddressAuto | ReturnAddressCustom} ReturnAddress */

/**
 * @typedef {Object} DomesticRecipientAddress
 * @property {'domestic'} mode
 * @property {string[]} addresseeLines
 * @property {string} district
 * @property {string} streetOrPoBox
 * @property {string} postalCode
 * @property {string} city
 */

/**
 * @typedef {Object} InternationalRecipientAddress
 * @property {'international'} mode
 * @property {string[]} lines
 * @property {string} country
 */

/** @typedef {DomesticRecipientAddress | InternationalRecipientAddress} RecipientAddressZone */

/**
 * @typedef {Object} InformationBlockEntry
 * @property {string} label
 * @property {string} value
 */

/**
 * @typedef {Object} InformationBlockGroup
 * @property {InformationBlockEntry[]} entries
 */

/**
 * @typedef {Object} ReferenceCodes
 * @property {string} yourReference
 * @property {string} yourMessageDate
 * @property {string} ourReference
 * @property {string} ourMessageDate
 */

/**
 * @typedef {Object} ContactDetails
 * @property {string} name
 * @property {string} phone
 * @property {string} fax
 * @property {string} email
 */

/**
 * @typedef {Object} StandardInformationBlock
 * @property {'standard'} mode
 * @property {ReferenceCodes} referenceCodes
 * @property {ContactDetails} contactDetails
 * @property {string} date
 */

/**
 * @typedef {Object} CustomInformationBlock
 * @property {'custom'} mode
 * @property {InformationBlockGroup[]} groups
 */

/** @typedef {StandardInformationBlock | CustomInformationBlock} InformationBlock */

/**
 * @typedef {Object} Signer
 * @property {string} prefix
 * @property {string} name
 * @property {string} role
 */

/**
 * @typedef {Object} LetterTypography
 * @property {FontFamilyId} fontFamily
 * @property {BaseFontSizePt} baseFontSizePt
 * @property {number} lineHeightFactor
 */

/**
 * @typedef {Object} PageMarks
 * @property {boolean} foldMarks
 * @property {boolean} punchMark
 */

/**
 * @typedef {Object} PageNumbering
 * @property {PageNumberingFormat} format
 */

/**
 * @typedef {Object} Sender
 * @property {string} name
 * @property {string[]} additionalLines
 * @property {string} streetOrPoBox
 * @property {string} postalCode
 * @property {string} city
 */

/**
 * @typedef {Object} EndorsementZone
 * @property {ReturnAddress} returnAddress
 * @property {string[]} endorsements
 */

/**
 * @typedef {Object} AddressField
 * @property {EndorsementZone} endorsementZone
 * @property {RecipientAddressZone} recipientAddressZone
 */

/**
 * @typedef {Object} SignatureBlock
 * @property {string} companyName
 * @property {boolean} handwrittenSignature
 * @property {number} signatureSpaceLines
 * @property {RepresentationPrefixPosition} prefixPosition
 * @property {Signer[]} signers
 */

/**
 * @typedef {Object} NoteList
 * @property {boolean} boldHeading
 * @property {string[]} items
 */

/**
 * @typedef {Object} TextArea
 * @property {string} subject
 * @property {boolean} subjectBold
 * @property {SubjectTopBlankLines} subjectTopBlankLines
 * @property {string} salutation
 * @property {string} letterBody
 * @property {string} complimentaryClose
 * @property {SignatureBlock} signatureBlock
 * @property {NoteList} enclosureNote
 * @property {NoteList} distributionNote
 */

/**
 * @typedef {Object} Letter
 * @property {1} schemaVersion
 * @property {DocumentTemplate} documentTemplate
 * @property {LetterTypography} typography
 * @property {PageMarks} pageMarks
 * @property {PageNumbering} pageNumbering
 * @property {Sender} sender
 * @property {AddressField} addressField
 * @property {InformationBlock} informationBlock
 * @property {TextArea} textArea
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
    pageMarks: {
      foldMarks: true,
      punchMark: true,
    },
    pageNumbering: {
      format: "pageOfTotal",
    },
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
      contactDetails: {
        name: "",
        phone: "",
        fax: "",
        email: "",
      },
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
        signatureSpaceLines:
          TYPOGRAPHY_RULES.textAreaBlankLines.minSignatureSpace,
        prefixPosition: "inline",
        signers: [{ prefix: "", name: "", role: "" }],
      },
      enclosureNote: {
        boldHeading: true,
        items: [],
      },
      distributionNote: {
        boldHeading: true,
        items: [],
      },
    },
  };
}
