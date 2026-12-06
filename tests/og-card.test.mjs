import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import sharp from "sharp";
import { OG_HEIGHT, OG_WIDTH, buildOgSvg, renderOgCardPng, wrapLines } from "../scripts/og-card.mjs";

describe("og-card", () => {
  it("wraps short, long, overflowing, and long-word titles cleanly", () => {
    assert.deepEqual(wrapLines("Quick start", 28, 2), ["Quick start"]);
    assert.deepEqual(wrapLines("", 28, 2), []);

    const wrapped = wrapLines("Keyboard shortcuts and navigation in Tisty desktop", 24, 3);
    assert.ok(wrapped.length >= 2 && wrapped.length <= 3);
    assert.ok(wrapped.every((line) => line.length <= 24));

    const truncated = wrapLines("This is a very long sentence that definitely exceeds the maximum number of allowed lines here.", 20, 2);
    assert.equal(truncated.length, 2);
    assert.ok(truncated[1].endsWith("…"));
    assert.ok(truncated[1].length <= 20);

    const longWord = wrapLines("Supercalifragilisticexpialidocious end", 12, 2);
    assert.equal(longWord.length, 2);
    assert.equal(longWord[0], "Supercalifra");
    assert.ok(longWord[1].endsWith("…"));
    assert.ok(longWord[1].length <= 12);
  });

  it("escapes XML, validates accent hex fallback, and shifts eyebrow for icons in buildOgSvg", () => {
    const svgWithFallback = buildOgSvg({
      eyebrow: `Docs & <Guides>`,
      title: `Use "quotes" & 'apostrophes'`,
      subtitle: `Sub <script>`,
      domain: "tisty.app",
      footerNote: "Free & open source",
      accent: "javascript:alert(1)",
      hasIcon: false,
    });

    assert.ok(svgWithFallback.includes("DOCS &amp; &lt;GUIDES&gt;"));
    assert.ok(svgWithFallback.includes("Use &quot;quotes&quot; &amp; &apos;apostrophes&apos;"));
    assert.ok(svgWithFallback.includes("Sub &lt;script&gt;"));
    assert.ok(svgWithFallback.includes("Free &amp; open source"));
    assert.ok(svgWithFallback.includes('fill="#f97c3d"'));
    assert.ok(!svgWithFallback.includes("javascript:alert"));
    assert.ok(svgWithFallback.includes('<text x="72" y="99"'));

    const svgWithIcon = buildOgSvg({
      eyebrow: "Pricing",
      title: "Free forever",
      domain: "tabear.app",
      accent: "#2563eb",
      hasIcon: true,
    });

    assert.ok(svgWithIcon.includes('fill="#2563eb"'));
    assert.ok(svgWithIcon.includes('<text x="148" y="99"'));
    assert.ok(!svgWithIcon.includes('text-anchor="end"'));
  });

  it("renders valid 1200x630 PNGs with and without an iconPath", async () => {
    const withoutIcon = await renderOgCardPng({
      eyebrow: "rgment · Pricing",
      title: "Free, and no small print.",
      subtitle: "Every application here is free: no paid tier and no account.",
      domain: "rgment.dev",
      footerNote: "Free & open source · Windows & macOS",
      accent: "#f97c3d",
    });
    const metaWithout = await sharp(withoutIcon).metadata();
    assert.equal(metaWithout.format, "png");
    assert.equal(metaWithout.width, OG_WIDTH);
    assert.equal(metaWithout.height, OG_HEIGHT);
    assert.equal(metaWithout.width, 1200);
    assert.equal(metaWithout.height, 630);

    const withIcon = await renderOgCardPng({
      eyebrow: "Tisty · Docs",
      title: "Keyboard shortcuts",
      subtitle: "Navigate tasks, documents, and the palette from your keyboard.",
      domain: "tisty.app",
      footerNote: "Free & open source · Windows & macOS",
      accent: "#f97c3d",
      iconPath: path.resolve("public/icon-192.png"),
    });
    const metaWith = await sharp(withIcon).metadata();
    assert.equal(metaWith.format, "png");
    assert.equal(metaWith.width, 1200);
    assert.equal(metaWith.height, 630);
  });
});
