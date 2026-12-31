// @ts-check
// verifies: [REQ-014], [CON-005], [DAT-003], [TC-001]

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  BUNDLED_FONTS,
  DEFAULT_FONT_ID,
  getBundledFont,
  getFontCssStack,
} from "../../src/letter/fonts.js";

const SRC_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../src",
);

describe("bundled font catalog & @font-face CSS ([DAT-003], [REQ-014], [CON-005], [TC-001])", () => {
  it("freezes BUNDLED_FONTS with unique entries, ibm-plex-sans default, and fail-fast lookup", () => {
    assert.ok(Object.isFrozen(BUNDLED_FONTS));
    for (const font of BUNDLED_FONTS) {
      assert.ok(Object.isFrozen(font));
    }

    assert.equal(BUNDLED_FONTS[0].id, "ibm-plex-sans");
    assert.equal(DEFAULT_FONT_ID, "ibm-plex-sans");
    assert.equal(new Set(BUNDLED_FONTS.map((f) => f.id)).size, BUNDLED_FONTS.length);
    assert.equal(
      new Set(BUNDLED_FONTS.map((f) => f.displayName)).size,
      BUNDLED_FONTS.length,
    );

    assert.equal(getFontCssStack("ibm-plex-sans"), "'IBM Plex Sans', sans-serif");
    assert.throws(() => getBundledFont(/** @type {any} */ ("arial")), RangeError);
  });

  it("references existing relative static WOFF2 binaries and SIL OFL licenses under src/", () => {
    for (const font of BUNDLED_FONTS) {
      for (const relPath of [
        font.regularWoff2Path,
        font.boldWoff2Path,
        font.licensePath,
      ]) {
        assert.ok(!relPath.startsWith("/"), `Path must be relative: ${relPath}`);
        assert.ok(!/^https?:\/\//i.test(relPath), `Must not be external URL: ${relPath}`);
        assert.ok(fs.existsSync(path.join(SRC_DIR, relPath)), `Missing asset: ${relPath}`);
      }

      for (const woffPath of [font.regularWoff2Path, font.boldWoff2Path]) {
        const header = fs
          .readFileSync(path.join(SRC_DIR, woffPath))
          .subarray(0, 4)
          .toString("ascii");
        assert.equal(header, "wOF2", `Expected WOFF2 binary header for ${woffPath}`);
      }

      const licenseText = fs.readFileSync(
        path.join(SRC_DIR, font.licensePath),
        "utf8",
      );
      assert.match(licenseText, /SIL OPEN FONT LICENSE/i, font.licensePath);
    }
  });

  it("matches src/styles/fonts.css @font-face declarations 1-to-1 with BUNDLED_FONTS", () => {
    const css = fs
      .readFileSync(path.join(SRC_DIR, "styles/fonts.css"), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "");

    assert.ok(!/local\s*\(/i.test(css), "fonts.css must not use local() font sources");
    assert.ok(!/https?:\/\//i.test(css), "fonts.css must not reference external URLs");

    const blocks = [...css.matchAll(/@font-face\s*\{([^}]+)\}/g)].map(
      (match) => match[1] ?? "",
    );
    assert.equal(blocks.length, BUNDLED_FONTS.length * 2);

    const parsedFaces = blocks.map((block) => {
      const family = block.match(/font-family:\s*['"]([^'"]+)['"]/)?.[1] ?? "";
      const weight = block.match(/font-weight:\s*(\d+)/)?.[1] ?? "";
      const style = block.match(/font-style:\s*(\w+)/)?.[1] ?? "";
      const url =
        block.match(/src:\s*url\(['"]([^'"]+)['"]\)\s*format\(['"]woff2['"]\)/)?.[1] ??
        "";
      assert.equal(style, "normal");
      return { family, weight, url };
    });

    for (const font of BUNDLED_FONTS) {
      const regular = parsedFaces.find(
        (face) => face.family === font.displayName && face.weight === "400",
      );
      const bold = parsedFaces.find(
        (face) => face.family === font.displayName && face.weight === "700",
      );
      assert.ok(regular, `Missing 400 @font-face for ${font.displayName}`);
      assert.ok(bold, `Missing 700 @font-face for ${font.displayName}`);
      assert.equal(regular.url, `../${font.regularWoff2Path}`);
      assert.equal(bold.url, `../${font.boldWoff2Path}`);
    }
  });
});
