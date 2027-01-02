# Glossary & Domain Model

Canonical German DIN 5008 headings with `Code` identifiers for contracts/code. Normative mm dimensions live in `01-requirements/functional.md`.

## DOM-001: Dokumentvorlage
- `documentTemplate` · Aliases: Vorlage · Related: `[DOM-002]`, `[DOM-003]`
- **EN:** Reusable DIN 5008 letter blueprint defining layout zones and formatting rules (Form A or B).
- **DE:** Wiederverwendbare DIN-5008-Briefvorlage für Layoutbereiche und Formatierungsregeln (Form A oder B).

## DOM-002: Form A
- `formA` · Related: `[DOM-001]`, `[DOM-003]`
- **EN:** DIN 5008 layout with compact, raised letterhead (*hochgestellter Briefkopf*).
- **DE:** DIN-5008-Briefbogenform mit kleinerem, hochgestelltem Briefkopf.

## DOM-003: Form B
- `formB` · Related: `[DOM-001]`, `[DOM-002]`
- **EN:** DIN 5008 layout with taller, lowered letterhead (*tiefgestellter Briefkopf*).
- **DE:** DIN-5008-Briefbogenform mit größerem, tiefgestelltem Briefkopf.

## DOM-004: Briefkopf
- `letterhead` · Related: `[DOM-002]`, `[DOM-003]`
- **EN:** Top zone on page 1 for sender ID and optional visuals (name, address, logo, contact).
- **DE:** Oberer Bereich auf Seite 1 für Absender- und Gestaltungselemente (Name, Anschrift, Logo, Kontakt).

## DOM-005: Anschriftfeld
- `addressField` · Aliases: Adressfeld · Related: `[DOM-002]`, `[DOM-003]`
- **EN:** Fixed window-envelope zone on page 1 combining endorsement and recipient address zones.
- **DE:** Fester Fensterumschlag-Bereich auf Seite 1 aus Zusatz-/Vermerkzone und Anschriftzone.

## DOM-006: Zusatz- und Vermerkzone
- `endorsementZone` · Related: `[DOM-005]`
- **EN:** Upper address-field sub-zone for postal endorsements (*Einschreiben*, *Persönlich*) and optional return address line.
- **DE:** Oberer Teil des Anschriftfeldes für postalische Zusätze/Vermerke (*Einschreiben*, *Persönlich*) und optionale Rücksendeangabe.

## DOM-007: Rücksendeangabe
- `returnAddressLine` · Related: `[DOM-006]`
- **EN:** Compact single-line sender address in the endorsement zone, visible in a window envelope.
- **DE:** Kompakte einzeilige Absenderangabe in der Zusatz-/Vermerkzone, im Briefumschlagfenster sichtbar.

## DOM-008: Anschriftzone
- `recipientAddressZone` · Related: `[DOM-005]`
- **EN:** Lower address-field sub-zone for the recipient's postal address.
- **DE:** Unterer Teil des Anschriftfeldes für die Empfänger-Postanschrift.

## DOM-009: Informationsblock
- `informationBlock` · Related: `[DOM-002]`, `[DOM-003]`, `[DOM-005]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`, `[DOM-030]`
- **EN:** Right-side zone on page 1 for sender metadata (reference codes, contact details, date); variants: `[DOM-028]` and `[DOM-029]`.
- **DE:** Rechter Bereich auf Seite 1 für Absender-Metadaten (Bezugszeichen, Kommunikationsangaben, Datum); Varianten: `[DOM-028]` und `[DOM-029]`.

## DOM-010: Betreff
- `subject`
- **EN:** Concise topic line above the salutation.
- **DE:** Kurze Inhaltsangabe zum Briefthema oberhalb der Anrede.

## DOM-011: Anrede
- `salutation`
- **EN:** Opening greeting between subject and letter body.
- **DE:** Eröffnende Begrüßung zwischen Betreff und Brieftext.

## DOM-012: Brieftext
- `letterBody`
- **EN:** Main message text between salutation and complimentary close.
- **DE:** Eigentlicher Mitteilungstext zwischen Anrede und Grußformel.

## DOM-013: Grußformel
- `complimentaryClose`
- **EN:** Closing valediction after the letter body (e.g., *Mit freundlichen Grüßen*).
- **DE:** Abschließende Grußzeile nach dem Brieftext (z. B. *Mit freundlichen Grüßen*).

## DOM-014: Unterschriftenblock
- `signatureBlock` · Related: `[DOM-013]`
- **EN:** Area below the close for optional organization name, prefixes (*i. A.*, *i. V.*, *ppa.*), handwritten signature space, and signer details.
- **DE:** Bereich unter der Grußformel für optionale Unternehmensbezeichnung, Zusätze (*i. A.*, *i. V.*, *ppa.*), Unterschriftsraum und Unterzeichner.

## DOM-015: Anlagenvermerk
- `enclosureNote`
- **EN:** Note announcing or listing enclosed documents.
- **DE:** Hinweis auf oder Auflistung beigefügter Anlagen.

## DOM-016: Verteilvermerk
- `distributionNote` · Aliases: Verteilervermerk
- **EN:** Note listing additional copy recipients.
- **DE:** Hinweis auf weitere Empfänger einer Briefkopie.

## DOM-017: Geschäftsangaben
- `businessDetails`
- **EN:** Legal/business footer disclosures (legal form, register court, commercial register no., directors, bank, VAT ID).
- **DE:** Rechtliche/geschäftliche Fußzeilenangaben (Rechtsform, Registergericht, Handelsregisternr., Geschäftsführung, Bank, USt-IdNr.).

## DOM-018: Heftrand
- `bindingMargin`
- **EN:** Reserved left margin kept clear for hole-punching and filing.
- **DE:** Reservierter linker Seitenrand zum Lochen und Abheften.

## DOM-019: Falzmarken
- `foldMarks` · Aliases: Faltmarken · Related: `[DOM-002]`, `[DOM-003]`
- **EN:** Upper and lower short horizontal folding marks on page 1's left edge.
- **DE:** Obere und untere kurze waagerechte Falzhilfen am linken Rand von Seite 1.

## DOM-020: Lochmarke
- `punchMark`
- **EN:** Short horizontal hole-punch alignment mark at vertical page center on the left edge.
- **DE:** Kurze waagerechte Locher-Ausrichtungshilfe in der vertikalen Blattmitte links.

## DOM-021: Teilbetreff
- `subSubject` · Related: `[DOM-010]`, `[DOM-012]`
- **EN:** Optional body sub-heading dividing topics under the main subject.
- **DE:** Optionale Zwischenüberschrift im Brieftext unterhalb des Hauptbetreffs.

## DOM-022: Werbliche Elemente
- `promotionalElements`
- **EN:** Optional promotional or supplemental remarks below the closing (e.g., *PS* / postscript).
- **DE:** Optionale werbliche oder ergänzende Hinweise unter dem Briefschluss (z. B. *PS* / Postskriptum).

## DOM-023: Textfeld
- `textArea` · Aliases: Textbereich, Schreibfeld · Related: `[DOM-010]`, `[DOM-011]`, `[DOM-012]`, `[DOM-013]`, `[DOM-014]`, `[DOM-015]`, `[DOM-016]`, `[DOM-018]`, `[DOM-021]`, `[DOM-022]`
- **EN:** Main content area (subject through closing/remarks) bounded by binding and page margins, excluding letterhead, address field, info block, footer, and page numbering.
- **DE:** Hauptinhaltsbereich (Betreff bis Schluss/Vermerke) innerhalb von Heftrand und Seitenrändern, ohne Briefkopf, Anschriftfeld, Informationsblock, Fußzeile, Seitennummerierung.

## DOM-024: Fußzeile
- `footer` · Related: `[DOM-017]`, `[DOM-023]`
- **EN:** Bottom zone for business disclosures, below text area/page numbering and above bottom margin.
- **DE:** Unterer Bereich für Geschäftsangaben, unter Textfeld/Seitennummerierung und über dem unteren Seitenrand.

## DOM-025: Seitennummerierung
- `pageNumbering` · Aliases: Seitenangabe, Seitenzahl · Related: `[DOM-023]`, `[DOM-024]`
- **EN:** Page indicator between text area and footer on multi-page letters (omitted on single-page letters).
- **DE:** Seitenangabe zwischen Textfeld und Fußzeile bei mehrseitigen Briefen (entfällt bei einseitigen Briefen).

## DOM-026: Bezugszeichen
- `referenceCodes` · Related: `[DOM-009]`
- **EN:** Reference metadata linking prior correspondence/files (*Ihr Zeichen*, *Ihre Nachricht vom*, *Unser Zeichen*, *Unsere Nachricht vom*).
- **DE:** Zuordnungsangaben für Vorgänge (*Ihr Zeichen*, *Ihre Nachricht vom*, *Unser Zeichen*, *Unsere Nachricht vom*).

## DOM-027: Kommunikationsangaben
- `contactDetails` · Related: `[DOM-009]`
- **EN:** Sender contact info for follow-up (contact person, phone, fax, email, website).
- **DE:** Absender-Kontaktdaten für Rückfragen (Ansprechperson, Telefon, Telefax, E-Mail, Internet).

## DOM-028: Standardinformationsblock
- `standardInformationBlock` · Related: `[DOM-009]`, `[DOM-026]`, `[DOM-027]`, `[DOM-029]`, `[DOM-030]`
- **EN:** Standardized info block with fixed colon-terminated `Leitwort [DOM-030]` + single space + inline value (e.g., *Name: Peter Scholz*), no shared secondary alignment line.
- **DE:** Standardisierter Informationsblock mit festen Leitwörtern (`[DOM-030]`), `:`, einem Leerzeichen und Wert inline (z. B. *Name: Peter Scholz*), ohne neue Fluchtlinie.

## DOM-029: Gestalteter Informationsblock
- `customInformationBlock` · Related: `[DOM-009]`, `[DOM-028]`, `[DOM-030]`
- **EN:** Designed info block allowing custom alignment (e.g., shared *neue Fluchtlinie* separating labels and values) and optional custom entries.
- **DE:** Gestalterischer Informationsblock mit freierer Ausrichtung (z. B. gemeinsame *neue Fluchtlinie*) und optional frei wählbaren Angaben.

## DOM-030: Leitwort
- `fieldLabel` · Aliases: Leitwörter · Related: `[DOM-009]`, `[DOM-026]`, `[DOM-027]`, `[DOM-028]`, `[DOM-029]`
- **EN:** Short German label before an info-block value, rendered with trailing `:` (e.g., *Ihr Zeichen:*, *Name:*, *Datum:*).
- **DE:** Kurzes Stichwort vor einem Wert im Informationsblock mit abschließendem `:` (z. B. *Ihr Zeichen:*, *Name:*, *Datum:*).

## DOM-031: Privatbrief
- `privateLetter` · Related: `[DOM-001]`, `[DOM-032]`
- **EN:** Personal formal letter by a private individual, typically omitting commercial footer disclosures and optionally using a compact date/place line.
- **DE:** Formeller Brief einer Privatperson, üblicherweise ohne geschäftliche Fußzeilenangaben und optional mit kompakter Orts-/Datumszeile.

## DOM-032: Geschäftsbrief
- `businessLetter` · Related: `[DOM-001]`, `[DOM-004]`, `[DOM-009]`, `[DOM-017]`, `[DOM-024]`, `[DOM-031]`
- **EN:** Commercial or organizational formal letter supporting letterhead, structured information block, representation prefixes, and statutory business footer disclosures.
- **DE:** Geschäftlicher oder behördlicher Brief mit Briefkopf, strukturiertem Informationsblock, Unterschriftszusätzen und geschäftlichen Fußzeilenangaben.

## DOM-033: Inlandsanschrift
- `domesticAddress` · Related: `[DOM-008]`, `[DOM-034]`
- **EN:** Recipient postal address within Germany structured per DIN 5008 and Deutsche Post conventions (addressee, optional district, street/PO Box with optional unit locator, postal code and city).
- **DE:** Empfänger-Postanschrift innerhalb Deutschlands nach DIN 5008 und Vorgaben der Deutschen Post (Empfänger, optional Ortsteil, Straße/Postfach mit optionalem Wohnungs-/Gebäudezusatz, PLZ und Ort).

## DOM-034: Auslandsanschrift
- `internationalAddress` · Related: `[DOM-008]`, `[DOM-033]`
- **EN:** Recipient postal address outside Germany following DIN 5008 and UPU conventions, ending with the destination locality and German uppercase destination country name without a country prefix before the postal code.
- **DE:** Empfänger-Postanschrift ins Ausland nach DIN 5008 und UPU-Vorgaben, abschließend mit Bestimmungsort und Bestimmungsland in Großbuchstaben ohne Länderkennzeichen vor der Postleitzahl.

## DOM-035: Folgeseite
- `continuationPage` · Aliases: Fortsetzungsseite · Related: `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
- **EN:** Second or subsequent page of a multi-page letter carrying continued text area content, optional continuation header/footer, and page numbering (omitting address field, information block, and fold marks).
- **DE:** Zweite oder weitere Seite eines mehrseitigen Briefes mit fortlaufendem Textfeld, optionaler Kopf-/Fußzeile und Seitennummerierung (ohne Anschriftfeld, Informationsblock und Falzmarken).

## DOM-036: Freistehende Textzeile
- `freestandingLine` · Aliases: Freistehende Zeile · Related: `[DOM-012]`, `[DOM-023]`
- **EN:** Standalone single line in the letter body separated by blank lines before and after, typically without a trailing period.
- **DE:** Alleinstehende einzelne Textzeile im Brieftext mit je einer Leerzeile davor und danach, üblicherweise ohne abschließenden Punkt.

## DOM-037: Fußnote
- `footnote` · Related: `[DOM-012]`, `[DOM-023]`, `[DOM-024]`, `[DOM-025]`
- **EN:** Numbered supplemental note referenced via superscript in the letter body and placed at the bottom of the same page above page numbering and footer.
- **DE:** Nummerierte ergänzende Anmerkung mit hochgestelltem Verweis im Brieftext am unteren Ende derselben Seite oberhalb von Seitennummerierung und Fußzeile.

## DOM-038: Briefhülle
- `envelope` · Aliases: Briefumschlag, Versandtasche · Related: `[DOM-005]`, `[DOM-007]`, `[DOM-039]`
- **EN:** Standardized mailing envelope (windowed or non-windowed) matching folded or flat A4 letters for postal dispatch.
- **DE:** Genormter Briefumschlag bzw. genormte Versandtasche (mit oder ohne Sichtfenster) für den Postversand gefalteter oder ungefalteter A4-Briefe.

## DOM-039: Frankierzone
- `frankingZone` · Related: `[DOM-038]`
- **EN:** Reserved upper-right area on an envelope kept clear for postage stamps or franking marks.
- **DE:** Reservierter Bereich oben rechts auf einer Briefhülle für Briefmarken oder Frankiervermerke.
