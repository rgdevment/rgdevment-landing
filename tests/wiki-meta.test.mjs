import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe as suite, it } from "node:test";
import { askedOn, clip, describe, extractFaq, leadDescription, plainText } from "../scripts/wiki-meta.mjs";

suite("wiki metadata helpers", () => {
  it("extracts FAQ questions formatted in bold", () => {
    const body = [
      "## The basics",
      "",
      "**Is Tisty free?**",
      "Yes, completely free under AGPL-3.0.",
      "",
      "**Does it need an account?**",
      "No.",
      "",
      "**Where is my data kept?**",
      "On your own disk.",
    ].join("\n");

    const result = askedOn(body, "en");
    assert.equal(result, "Answers to: Is Tisty free? Does it need an account? Where is my data kept?");
  });

  it("extracts FAQ questions formatted as Markdown headings (## and ###)", () => {
    const body = [
      "### ¿Es gratis?",
      "Sí, es de código abierto.",
      "",
      "### ¿Necesito una cuenta o conexión a internet?",
      "No, funciona en tu equipo sin cuentas.",
      "",
      "## ¿Dónde se guardan mis datos?",
      "En una carpeta local en tu disco.",
    ].join("\n");

    const result = askedOn(body, "es");
    assert.ok(result, "expected heading-based FAQ questions to be detected");
    assert.ok(result.startsWith("Respuestas a: "));
    assert.ok(result.includes("¿Es gratis?"));
    assert.ok(result.includes("¿Necesito una cuenta o conexión a internet?"));
    assert.ok(result.length <= 158);
  });

  it("ignores pages with fewer than 3 questions", () => {
    const body = "## A task or a document?\n\nTisty keeps two kinds of things.\n\n**Need more?**\nSee the guide.";
    assert.equal(askedOn(body, "en"), null);
  });

  it("contextualizes short intro pages followed by tables (keyboard-shortcuts)", () => {
    const body = [
      "The whole window works from the keyboard.",
      "",
      "| Shortcut | What it does |",
      "| :-- | :-- |",
      "| `Ctrl+P` | Open the palette |",
      "",
      "If another program already holds the capture shortcut, Tisty takes another one and tells you which in Settings.",
      "",
      "## In Settings",
      "",
      "Move between pages with arrow keys.",
      "",
      "## The palette",
      "",
      "Jump straight to any document or task.",
      "",
      "## In the light viewer",
      "",
      "Quick keys for external files.",
    ].join("\n");

    const result = describe(body, "en", { title: "Keyboard shortcuts", product: "Tisty", section: "Getting started" });
    assert.ok(result.length >= 85 && result.length <= 158, `unexpected length ${result.length}: ${result}`);
    assert.ok(result.includes("Keyboard shortcuts"), result);
    assert.ok(result.includes("The whole window works from the keyboard"), result);
    assert.ok(!result.includes("capture shortcut"), "should not jump to a footnote below a table");
  });

  it("summarizes heading-first troubleshooting pages instead of taking an out-of-context paragraph", () => {
    const body = [
      "## The shortcut does not open the panel",
      "",
      "**Another program uses the same combination.** This is the most common cause.",
      "",
      "## I picked it, but it was not pasted",
      "",
      "When CoPanda cannot paste for you, it leaves the item copied.",
      "",
      "## On a Mac nothing gets pasted",
      "",
      "The Accessibility permission is missing.",
    ].join("\n");

    const result = describe(body, "en", { title: "Troubleshooting", product: "CoPanda", section: "Help" });
    assert.ok(result.length >= 85 && result.length <= 158, `unexpected length ${result.length}: ${result}`);
    assert.ok(result.startsWith("Troubleshooting in CoPanda:"), result);
    assert.ok(result.includes("The shortcut does not open the panel"), result);
  });

  it("uses fuller text on multi-sentence openings (paste-as) instead of stopping at 70 chars", () => {
    const body =
      "The same card can be pasted in another form without changing what is stored. You copied text with bold and need it clean; you copied a colour in hex and your CSS wants `rgb()`; you copied a one-line JSON and want to read it laid out.";

    const result = describe(body, "en", { title: "Paste as…", product: "CoPanda" });
    assert.ok(result.length >= 85 && result.length <= 158, `unexpected length ${result.length}: ${result}`);
    assert.ok(result.startsWith("The same card can be pasted"), result);
  });

  it("enriches short opening paragraphs with page context (backup-and-migration)", () => {
    const body = [
      "Everything on this page is in **Settings**, and none of it goes over the internet.",
      "",
      "## Exporting your history",
      "",
      "**Settings › Backup › Export…** writes a single `.cpbackup` file.",
    ].join("\n");

    const result = describe(body, "en", { title: "Backup and migration", product: "CoPanda", section: "Your data" });
    assert.ok(result.length >= 85 && result.length <= 158, `unexpected length ${result.length}: ${result}`);
    assert.equal(
      result,
      "Backup and migration in CoPanda: Everything on this page is in Settings, and none of it goes over the internet.",
    );
  });

  it("ignores questions inside fenced code blocks", () => {
    const body = [
      "```md",
      "### Question one?",
      "### Question two?",
      "### Question three?",
      "```",
      "",
      "This page documents how code blocks work in Tisty documents across Windows and macOS without touching external files.",
    ].join("\n");

    assert.equal(askedOn(body, "en"), null);
    const result = describe(body, "en");
    assert.ok(result.startsWith("This page documents how code blocks work"));
  });

  it("strips Markdown formatting and clips cleanly within 158 chars", () => {
    assert.equal(plainText("See [Privacy](/docs/privacy/) for **details** and `paths`."), "See Privacy for details and paths.");
    const long = "A".repeat(40) + " " + "B".repeat(50) + ". " + "C".repeat(90) + ".";
    const clipped = clip(long);
    assert.ok(clipped.length <= 158);
    assert.ok(clipped.endsWith("."));
  });

  it("does not append a duplicate period after question headings", () => {
    const body = [
      "## Browser profiles",
      "",
      "Chromium profiles are detected automatically.",
      "",
      "## Adding a browser by hand",
      "",
      "Add custom browsers in Settings.",
      "",
      "## Installed a new browser?",
      "",
      "Refresh the list in Settings.",
    ].join("\n");

    const result = describe(body, "en", { title: "Browsers and profiles", product: "tabear" });
    assert.ok(result.endsWith("Installed a new browser?"), result);
    assert.ok(!result.includes("?."), result);
  });

  it("avoids false sentence breaks on version numbers and trailing spaces before ellipsis", () => {
    const versionNearBoundary = `${"a".repeat(154)} v1.49 introduces new features for everyone on desktop.`;
    const clippedVersion = clip(versionNearBoundary, 158);
    assert.ok(!clippedVersion.endsWith("v1."), `should not stop mid-version: ${clippedVersion}`);
    assert.ok(clippedVersion.endsWith("…"), clippedVersion);

    const withEmDash = `${"word ".repeat(30)}something — more text that overflows the limit cleanly.`;
    const clippedDash = clip(withEmDash, 158);
    assert.ok(!/\s…$/.test(clippedDash), `should not leave space before ellipsis: "${clippedDash}"`);
  });

  it("keeps FAQ descriptions at least 85 chars when the second question overflows 158 chars", () => {
    const body = [
      "**Does Tisty work offline without an account?**",
      "Yes.",
      "",
      "**Can I sync encrypted backups through Google Drive, OneDrive or my own WebDAV server without installing any third-party cloud client?**",
      "Yes.",
      "",
      "**Where are my files stored?**",
      "On disk.",
    ].join("\n");

    const asked = askedOn(body, "en");
    assert.ok(asked && asked.length >= 85 && asked.length <= 158, `unexpected askedOn (${asked?.length}): ${asked}`);
  });

  it("handles heading-only pages without paragraphs cleanly and keeps leadDescription prose clean", () => {
    const tableOnly = [
      "## First topic",
      "",
      "| A | B |",
      "| :-- | :-- |",
      "| 1 | 2 |",
      "",
      "## Second topic",
      "",
      "| C | D |",
      "| :-- | :-- |",
      "| 3 | 4 |",
    ].join("\n");

    const result = describe(tableOnly, "en", { title: "Reference", product: "Tisty" });
    assert.ok(!result.includes(":."), result);
    assert.ok(result.includes("First topic"), result);

    const prose = "The whole window works from the keyboard.\n\n| A | B |\n| :-- | :-- |\n| 1 | 2 |";
    assert.equal(leadDescription(prose, "en"), "The whole window works from the keyboard.");
  });

  it("extracts Q&A pairs from bold and heading questions without bleeding across non-question boundaries", () => {
    const body = [
      "## The basics",
      "",
      "**Is Tisty free?**",
      "Yes, under [AGPL-3.0](https://example.com) with **no account** and `x86_64` builds.",
      "",
      "Second paragraph of the same answer.",
      "",
      "**My agent stopped seeing Tisty.**",
      "This troubleshooting note should not bleed into the previous answer.",
      "",
      "### Can I export my tasks?",
      "Use `jq`:",
      "```sh",
      "cat store/*/*.tisty",
      "```",
      "Or create a zip backup.",
      "",
      "## Sync",
      "",
      "## Can I sync with WebDAV?",
      "Yes, over `https://` with **very *important* __settings__**.",
      "",
      "---",
    ].join("\n");

    const faq = extractFaq(body);
    assert.equal(faq.length, 3);
    assert.deepEqual(faq[0], {
      q: "Is Tisty free?",
      a: "Yes, under AGPL-3.0 with no account and x86_64 builds. Second paragraph of the same answer.",
    });
    assert.equal(faq[1].q, "Can I export my tasks?");
    assert.ok(faq[1].a.includes("cat store/*/*.tisty"));
    assert.ok(faq[1].a.includes("Or create a zip backup."));
    assert.ok(!faq[0].a.includes("troubleshooting"));
    assert.deepEqual(faq[2], { q: "Can I sync with WebDAV?", a: "Yes, over https:// with very important settings." });
  });

  it("extracts Q&A pairs from all 6 real wiki FAQ files", () => {
    const files = [
      ".wikis/out/tisty/en/faq.md",
      ".wikis/out/tisty/es/preguntas-frecuentes.md",
      ".wikis/out/tabear/en/faq.md",
      ".wikis/out/tabear/es/preguntas-frecuentes.md",
      ".wikis/out/copanda/en/faq.md",
      ".wikis/out/copanda/es/preguntas-frecuentes.md",
    ];
    for (const file of files) {
      const raw = fs.readFileSync(path.resolve(file), "utf8");
      const body = raw.replace(/^---[\s\S]*?---\s*/, "");
      const faq = extractFaq(body);
      assert.ok(faq.length >= 15, `${file}: expected >= 15 FAQ items, got ${faq.length}`);
      for (const item of faq) {
        assert.ok(item.q.endsWith("?"), `${file}: question does not end with ?: ${item.q}`);
        assert.ok(item.a.length > 0, `${file}: empty answer for ${item.q}`);
        assert.ok(!item.a.includes("]("), `${file}: unstripped markdown link in answer for ${item.q}`);
      }
    }
  });
});
