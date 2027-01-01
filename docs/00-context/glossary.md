# Glossary & Domain Model

> **DAG Rule:** `DOM-XXX` — Domain vocabulary may reference other `[DOM-XXX]` entries only.  
> **Language Rule:** Headings use canonical **German DIN 5008** terms; definitions are written in **English and German** with an explicit **English / Code term** for `DAT-XXX` and implementation code. Keep normative mm dimensions in `REQ-XXX`.  
> **Template:** [`../TEMPLATES.md`](../TEMPLATES.md#00-context)

## DOM-001: Dokumentvorlage

- **English / Code term:** `documentTemplate`
- **Definition (EN):** Reusable, DIN 5008-compliant letter blueprint defining layout zones and formatting rules based on Form A or Form B.
- **Definition (DE):** Wiederverwendbare, DIN-5008-konforme Briefvorlage, die Layoutbereiche und Formatierungsregeln auf Basis von Form A oder Form B festlegt.
- **Aliases:** Vorlage
- **Related:** `[DOM-002]`, `[DOM-003]`

## DOM-002: Form A

- **English / Code term:** `formA`
- **Definition (EN):** DIN 5008 letter layout variant with a compact, raised letterhead (*hochgestellter Briefkopf*).
- **Definition (DE):** Briefbogenform nach DIN 5008 mit kleinerem, hochgestelltem Briefkopf.
- **Related:** `[DOM-001]`, `[DOM-003]`

## DOM-003: Form B

- **English / Code term:** `formB`
- **Definition (EN):** DIN 5008 letter layout variant with a taller, lowered letterhead (*tiefgestellter Briefkopf*).
- **Definition (DE):** Briefbogenform nach DIN 5008 mit größerem, tiefgestelltem Briefkopf.
- **Related:** `[DOM-001]`, `[DOM-002]`

## DOM-004: Briefkopf

- **English / Code term:** `letterhead`
- **Definition (EN):** Top layout zone on the first page reserved for sender identification and optional visual elements (e.g., name, address, logo, contact details).
- **Definition (DE):** Oberer Layoutbereich auf der ersten Seite für Absenderangaben und optionale Gestaltungselemente (z. B. Name, Anschrift, Logo, Kontaktdaten).
- **Related:** `[DOM-002]`, `[DOM-003]`

## DOM-005: Anschriftfeld

- **English / Code term:** `addressField`
- **Definition (EN):** Fixed layout zone on the first page aligned with standard window envelopes, composed of the endorsement zone and the recipient address zone.
- **Definition (DE):** Fest positionierter Layoutbereich auf der ersten Seite für das Sichtfenster genormter Fensterbriefumschläge, bestehend aus Zusatz- und Vermerkzone sowie Anschriftzone.
- **Aliases:** Adressfeld
- **Related:** `[DOM-002]`, `[DOM-003]`

## DOM-006: Zusatz- und Vermerkzone

- **English / Code term:** `endorsementZone`
- **Definition (EN):** Upper sub-zone of the address field for postal endorsements (e.g., *Einschreiben*, *Persönlich*) and an optional return address line.
- **Definition (DE):** Oberer Teilbereich des Anschriftfeldes für postalische Zusätze und Vermerke (z. B. *Einschreiben*, *Persönlich*) sowie optional die Rücksendeangabe.
- **Related:** `[DOM-005]`

## DOM-007: Rücksendeangabe

- **English / Code term:** `returnAddressLine`
- **Definition (EN):** Compact, single-line sender address in the endorsement zone, visible through a window envelope.
- **Definition (DE):** Kompakte, einzeilige Absenderangabe in der Zusatz- und Vermerkzone, sichtbar im Sichtfenster eines Fensterbriefumschlags.
- **Related:** `[DOM-006]`

## DOM-008: Anschriftzone

- **English / Code term:** `recipientAddressZone`
- **Definition (EN):** Lower sub-zone of the address field containing the recipient's postal address.
- **Definition (DE):** Unterer Teilbereich des Anschriftfeldes für die Postanschrift des Empfängers.
- **Related:** `[DOM-005]`

## DOM-009: Informationsblock

- **English / Code term:** `informationBlock`
- **Definition (EN):** Layout zone on the right side of the first page, adjacent to the address field, containing sender metadata such as reference codes (*Bezugszeichen*), contact details (*Kommunikationsangaben*), and the date. DIN 5008 distinguishes the `Standardinformationsblock [DOM-028]` and the `Gestalteter Informationsblock [DOM-029]`.
- **Definition (DE):** Rechts neben dem Anschriftfeld angeordneter Layoutbereich auf der ersten Seite für Absender-Metadaten wie Bezugszeichen, Kommunikationsangaben und Datum. DIN 5008 unterscheidet zwischen dem `Standardinformationsblock [DOM-028]` und dem `Gestalteter Informationsblock [DOM-029]`.
- **Related:** `[DOM-002]`, `[DOM-003]`, `[DOM-005]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`, `[DOM-030]`

## DOM-010: Betreff

- **English / Code term:** `subject`
- **Definition (EN):** Concise summary line stating the letter's topic, placed above the salutation.
- **Definition (DE):** Kurze Inhaltsangabe zum Thema des Briefes oberhalb der Anrede.

## DOM-011: Anrede

- **English / Code term:** `salutation`
- **Definition (EN):** Opening greeting addressing the recipient, placed between the subject and the letter body.
- **Definition (DE):** Eröffnende Begrüßung des Empfängers zwischen Betreff und Brieftext.

## DOM-012: Brieftext

- **English / Code term:** `letterBody`
- **Definition (EN):** Main message content of the letter, placed between the salutation and the closing.
- **Definition (DE):** Eigentlicher Mitteilungstext des Briefes zwischen Anrede und Grußformel.

## DOM-013: Grußformel

- **English / Code term:** `complimentaryClose`
- **Definition (EN):** Closing valediction following the letter body (e.g., *Mit freundlichen Grüßen*).
- **Definition (DE):** Abschließende Grußzeile nach dem Brieftext (z. B. *Mit freundlichen Grüßen*).

## DOM-014: Unterschriftenblock

- **English / Code term:** `signatureBlock`
- **Definition (EN):** Signature area below the complimentary close for an optional organization name, representation prefixes (e.g., *i. A.*, *i. V.*, *ppa.*), handwritten signature space, and signer details.
- **Definition (DE):** Unterschriftsbereich unterhalb der Grußformel für optionale Unternehmensbezeichnung, Zusätze (z. B. *i. A.*, *i. V.*, *ppa.*), Raum für die handschriftliche Unterschrift und Angaben zu den Unterzeichnenden.
- **Related:** `[DOM-013]`

## DOM-015: Anlagenvermerk

- **English / Code term:** `enclosureNote`
- **Definition (EN):** Note indicating or listing enclosed documents.
- **Definition (DE):** Hinweis, der beigefügte Anlagen ankündigt oder auflistet.

## DOM-016: Verteilvermerk

- **English / Code term:** `distributionNote`
- **Definition (EN):** Note listing additional recipients who receive a copy of the letter.
- **Definition (DE):** Hinweis, der weitere Empfänger auflistet, die eine Kopie des Briefes erhalten.

## DOM-017: Geschäftsangaben

- **English / Code term:** `businessDetails`
- **Definition (EN):** Legal and organizational disclosures placed in the letter footer (e.g., legal form, register court, commercial register number, managing directors, bank details, VAT ID).
- **Definition (DE):** Rechtliche und geschäftliche Pflicht- oder Zusatzangaben in der Fußzeile eines Briefes (z. B. Rechtsform, Registergericht, Handelsregisternummer, Geschäftsführung, Bankverbindung, USt-IdNr.).

## DOM-018: Heftrand

- **English / Code term:** `bindingMargin`
- **Definition (EN):** Reserved margin along the left edge of the page kept clear of letter content to allow hole-punching and filing.
- **Definition (DE):** Reservierter Seitenrand an der linken Blattkante, der für das Lochen und Abheften frei von Briefinhalt bleibt.

## DOM-019: Falzmarken

- **English / Code term:** `foldMarks`
- **Definition (EN):** Pair of short horizontal marks (upper and lower) on the left edge of the first page guiding letter folding for standard envelopes.
- **Definition (DE):** Paar kurzer waagerechter Markierungen (obere und untere) am linken Rand der ersten Seite als Falzhilfe für genormte Briefumschläge.
- **Aliases:** Faltmarken
- **Related:** `[DOM-002]`, `[DOM-003]`

## DOM-020: Lochmarke

- **English / Code term:** `punchMark`
- **Definition (EN):** Short horizontal mark centered vertically on the left edge of the page to align a standard hole punch.
- **Definition (DE):** Kurze waagerechte Markierung in der vertikalen Mitte am linken Blattrand als Ausrichtungshilfe für einen Locher.

## DOM-021: Teilbetreff

- **English / Code term:** `subSubject`
- **Definition (EN):** Optional sub-heading within the letter body dividing distinct topics under the main subject.
- **Definition (DE):** Optionale Zwischenüberschrift innerhalb des Brieftextes zur Gliederung einzelner Themen unterhalb des Hauptbetreffs.
- **Related:** `[DOM-010]`, `[DOM-012]`

## DOM-022: Werbliche Elemente

- **English / Code term:** `promotionalElements`
- **Definition (EN):** Optional promotional or supplemental remarks placed at the end of a letter below the closing (e.g., a *PS* / postscript or promotional notice).
- **Definition (DE):** Optionale werbliche oder ergänzende Hinweise am Ende eines Briefes unterhalb des Briefschlusses (z. B. *PS* / Postskriptum oder Werbehinweis).

## DOM-023: Textfeld

- **English / Code term:** `textArea`
- **Definition (EN):** Main content container of a letter spanning from the subject through the closing and optional supplemental remarks, bounded by the binding margin and page margins, and excluding the letterhead, address field, information block, footer, and page numbering.
- **Definition (DE):** Hauptinhaltsbereich eines Briefes vom Betreff über den Brieftext und Briefschluss bis zu optionalen abschließenden Vermerken, begrenzt durch Heftrand und Seitenränder, ohne Briefkopf, Anschriftfeld, Informationsblock, Fußzeile und Seitennummerierung.
- **Aliases:** Textbereich, Schreibfeld
- **Related:** `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-015]`, `[DOM-016]`, `[DOM-018]`, `[DOM-021]`, `[DOM-022]`

## DOM-024: Fußzeile

- **English / Code term:** `footer`
- **Definition (EN):** Bottom layout zone of a letter page reserved for business disclosures, positioned below the text area and any page numbering, and above the bottom page margin.
- **Definition (DE):** Unterer Layoutbereich einer Briefseite für Geschäftsangaben, positioniert unterhalb des Textfeldes und einer eventuellen Seitennummerierung sowie oberhalb des unteren Seitenrandes.
- **Related:** `[DOM-017]`, `[DOM-023]`

## DOM-025: Seitennummerierung

- **English / Code term:** `pageNumbering`
- **Definition (EN):** Page number indicator positioned between the text area and the footer on multi-page letters to identify the page sequence (omitted on single-page letters).
- **Definition (DE):** Seitenangabe zwischen dem Textfeld und der Fußzeile bei mehrseitigen Briefen zur Kennzeichnung der Seitenfolge (entfällt bei einseitigen Briefen).
- **Aliases:** Seitenangabe, Seitenzahl
- **Related:** `[DOM-023]`, `[DOM-024]`

## DOM-026: Bezugszeichen

- **English / Code term:** `referenceCodes`
- **Definition (EN):** Structured reference metadata in the information block linking correspondence to prior letters or internal files (e.g., recipient reference, recipient message date, sender reference, sender message date).
- **Definition (DE):** Strukturierte Zuordnungsangaben im Informationsblock zur Verknüpfung mit vorheriger Korrespondenz oder Vorgängen (z. B. *Ihr Zeichen*, *Ihre Nachricht vom*, *Unser Zeichen*, *Unsere Nachricht vom*).
- **Related:** `[DOM-009]`

## DOM-027: Kommunikationsangaben

- **English / Code term:** `contactDetails`
- **Definition (EN):** Sender contact details in the information block enabling direct follow-up (e.g., contact person, telephone, fax, email, website).
- **Definition (DE):** Kontaktdaten des Absenders im Informationsblock für direkte Rückfragen (z. B. Ansprechperson, Telefon, Telefax, E-Mail, Internet).
- **Related:** `[DOM-009]`

## DOM-028: Standardinformationsblock

- **English / Code term:** `standardInformationBlock`
- **Definition (EN):** Standardized DIN 5008 variant of the information block using fixed canonical labels (`Leitwort [DOM-030]`) terminated by a colon (`:`), followed by a single space and the value inline on the same line (e.g., *Name: Peter Scholz*), without a shared secondary alignment line.
- **Definition (DE):** Standardisierte DIN-5008-Variante des Informationsblocks mit festen kanonischen Leitwörtern (`Leitwort [DOM-030]`), jeweils abgeschlossen durch einen Doppelpunkt (`:`), gefolgt von einem einzelnen Leerzeichen und dem Wert in derselben Zeile (z. B. *Name: Peter Scholz*), ohne gemeinsame neue Fluchtlinie.
- **Related:** `[DOM-009]`, `[DOM-026]`, `[DOM-027]`, `[DOM-029]`, `[DOM-030]`

## DOM-029: Gestalteter Informationsblock

- **English / Code term:** `customInformationBlock`
- **Definition (EN):** Designed DIN 5008 variant of the information block permitting custom layout and alignment (such as a shared secondary alignment line / *neue Fluchtlinie* separating labels and values) as well as optional custom entries within the information block zone.
- **Definition (DE):** Gestalterisch angepasste DIN-5008-Variante des Informationsblocks mit freierer Anordnung und Ausrichtung (z. B. gemeinsame neue Fluchtlinie zur Trennung von Leitwörtern und Werten) sowie optional frei wählbaren Angaben innerhalb des Informationsblocks.
- **Related:** `[DOM-009]`, `[DOM-028]`, `[DOM-030]`

## DOM-030: Leitwort

- **English / Code term:** `fieldLabel`
- **Definition (EN):** Short German descriptor preceding a metadata value in the information block, terminated by a colon (`:`) when rendered (e.g., *Ihr Zeichen:*, *Name:*, *Datum:*).
- **Definition (DE):** Kurzes beschreibendes Stichwort vor einer Angabe im Informationsblock, bei der Darstellung abgeschlossen durch einen Doppelpunkt (`:`) (z. B. *Ihr Zeichen:*, *Name:*, *Datum:*).
- **Aliases:** Leitwörter
- **Related:** `[DOM-009]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`
