# Bundled Font Catalog Contract

## DAT-003: Bundled Static WOFF2 Font Catalog

- **Traces to:** `[REQ-014]`, `[ARC-001]`, `[ARC-002]`, `[ARC-101]`, `[CON-001]`, `[CON-005]`, `[NFR-002]`
- **Kind:** Asset Registry

Read-only array `BUNDLED_FONTS: readonly BundledFontEntry[]` ordered by formal DIN 5008 default preference (`index 0` is default). Each entry has `{ id, displayName, regularWoff2Path, boldWoff2Path, licensePath }` relative to `src/`:

|   # | `id` (`FontFamilyId`) | `displayName`   | `regularWoff2Path` / `boldWoff2Path` / `licensePath`                                       |
| --: | --------------------- | --------------- | ------------------------------------------------------------------------------------------ |
|   0 | `ibm-plex-sans`       | IBM Plex Sans   | `fonts/ibm-plex-sans/{IBMPlexSans-Regular.woff2, IBMPlexSans-Bold.woff2, OFL.txt}`         |
|   1 | `source-sans-3`       | Source Sans 3   | `fonts/source-sans-3/{SourceSans3-Regular.woff2, SourceSans3-Bold.woff2, OFL.txt}`         |
|   2 | `libertinus-sans`     | Libertinus Sans | `fonts/libertinus-sans/{LibertinusSans-Regular.woff2, LibertinusSans-Bold.woff2, OFL.txt}` |
|   3 | `arimo`               | Arimo           | `fonts/arimo/{Arimo-Regular.woff2, Arimo-Bold.woff2, OFL.txt}`                             |
|   4 | `noto-sans`           | Noto Sans       | `fonts/noto-sans/{NotoSans-Regular.woff2, NotoSans-Bold.woff2, OFL.txt}`                   |

### Invariants

1. **Default:** `BUNDLED_FONTS[0]` (`ibm-plex-sans`) is the default typeface (`[REQ-014]`).
2. **Static WOFF2 only (`[ARC-001]`):** Static upright `Regular` (`400`) and `Bold` (`700`) WOFF2 binaries only (no variable fonts), covering German Latin and DIN 5008 ISO/IEC 10646 punctuation (`[CON-001]`).
3. **Relative paths (`[ARC-101]`):** Paths are relative to the app root (no leading `/`) with zero external URLs (`[NFR-002]`).
4. **License & RFN integrity (`[CON-005]`):** Each directory preserves its `OFL.txt`; families with Reserved Font Names (`IBM Plex Sans`, `Source Sans 3`) use unmodified official upstream WOFF2 binaries.
5. **Immutability:** `BUNDLED_FONTS` and all entries are read-only at runtime.
