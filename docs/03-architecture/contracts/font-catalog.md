# Bundled Font Catalog Contract

> **DAG Rule:** `DAT-XXX` — Primary: `[DOM-XXX]`, `[REQ-XXX]`, `[ARC-XXX]` | Allowed: `[CON-XXX]`, `[NFR-XXX]`, `[DES-XXX]`  
> **Template:** [`../../TEMPLATES.md`](../../TEMPLATES.md#03-architecture)

## DAT-003: Bundled Static WOFF2 Font Catalog

- **Traces to:** `[REQ-014]`, `[ARC-001]`, `[ARC-002]`, `[ARC-101]`, `[CON-001]`, `[CON-005]`, `[NFR-002]`
- **Kind:** Data Schema / Asset Registry
- **Definition:**

  Read-only catalog mapping each curated typeface identifier to its display name, relative static WOFF2 asset paths (`Regular` `400` and `Bold` `700`), and SIL OFL 1.1 license path.

  ```ts
  /** @typedef {'ibm-plex-sans' | 'source-sans-3' | 'libertinus-sans' | 'arimo' | 'noto-sans'} FontFamilyId */

  interface BundledFontEntry {
    readonly id: FontFamilyId;
    readonly displayName: string;               // Human-readable UI label
    readonly regularWoff2Path: string;          // Relative to application root ([ARC-101])
    readonly boldWoff2Path: string;             // Relative to application root ([ARC-101])
    readonly licensePath: string;               // SIL OFL 1.1 OFL.txt relative to application root ([CON-005])
  }

  /** Ordered by formal DIN 5008 default preference; index 0 is the default ([REQ-014]). */
  const BUNDLED_FONTS: readonly BundledFontEntry[] = [
    {
      id: 'ibm-plex-sans',
      displayName: 'IBM Plex Sans',
      regularWoff2Path: 'fonts/ibm-plex-sans/IBMPlexSans-Regular.woff2',
      boldWoff2Path: 'fonts/ibm-plex-sans/IBMPlexSans-Bold.woff2',
      licensePath: 'fonts/ibm-plex-sans/OFL.txt',
    },
    {
      id: 'source-sans-3',
      displayName: 'Source Sans 3',
      regularWoff2Path: 'fonts/source-sans-3/SourceSans3-Regular.woff2',
      boldWoff2Path: 'fonts/source-sans-3/SourceSans3-Bold.woff2',
      licensePath: 'fonts/source-sans-3/OFL.txt',
    },
    {
      id: 'libertinus-sans',
      displayName: 'Libertinus Sans',
      regularWoff2Path: 'fonts/libertinus-sans/LibertinusSans-Regular.woff2',
      boldWoff2Path: 'fonts/libertinus-sans/LibertinusSans-Bold.woff2',
      licensePath: 'fonts/libertinus-sans/OFL.txt',
    },
    {
      id: 'arimo',
      displayName: 'Arimo',
      regularWoff2Path: 'fonts/arimo/Arimo-Regular.woff2',
      boldWoff2Path: 'fonts/arimo/Arimo-Bold.woff2',
      licensePath: 'fonts/arimo/OFL.txt',
    },
    {
      id: 'noto-sans',
      displayName: 'Noto Sans',
      regularWoff2Path: 'fonts/noto-sans/NotoSans-Regular.woff2',
      boldWoff2Path: 'fonts/noto-sans/NotoSans-Bold.woff2',
      licensePath: 'fonts/noto-sans/OFL.txt',
    },
  ];
  ```

- **Invariants / Constraints:**
  1. **Default ordering:** `BUNDLED_FONTS[0]` (`ibm-plex-sans`) is the default typeface for new letters (`[REQ-014]`).
  2. **Static WOFF2 only (`[ARC-001]`):** Every referenced font asset MUST be a static WOFF2 binary (`Regular` `400` and `Bold` `700` upright weights; no variable fonts) covering German Latin and DIN 5008 ISO/IEC 10646 punctuation (`[CON-001]`).
  3. **Relative paths (`[ARC-101]`):** All paths are relative to the application root (no leading `/`) with zero external URLs (`[NFR-002]`).
  4. **License preservation (`[CON-005]`):** Every entry MUST reference its accompanying `OFL.txt` file in the same directory; families with Reserved Font Names (`IBM Plex Sans`, `Source Sans 3`) use unmodified official upstream WOFF2 binaries.
  5. **Immutability:** `BUNDLED_FONTS` and its entries are read-only constants and MUST NOT be mutated at runtime.
