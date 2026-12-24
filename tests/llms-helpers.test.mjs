import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  absolutizeMarkdownLinks,
  cleanMarkdownForLlms,
  estimateTokens,
  extractUrlsFromLlms,
  findLlmsMarkupIssues,
  normalizeOwnHttps,
} from "../scripts/llms-helpers.mjs";

describe("llms-helpers", () => {
  it("normalizes insecure own-domain http links to https", () => {
    const input =
      "Visit http://rgment.dev/pricing/ and http://www.tisty.app/docs/ and http://tabear.app/ and http://copanda.app/ and http://example.com/";
    assert.equal(
      normalizeOwnHttps(input),
      "Visit https://rgment.dev/pricing/ and https://www.tisty.app/docs/ and https://tabear.app/ and https://copanda.app/ and http://example.com/",
    );
  });

  it("rewrites relative Markdown links and images without duplicating closing parens or breaking titles", () => {
    const input = [
      "See [Install](/docs/installation/).",
      "Read (see [Documents](/docs/documents/)).",
      'With title [Guide](/docs/guide/ "The Guide").',
      "External [GitHub](https://github.com/rgment-dev).",
      '![Shot](/docs-assets/shot.webp "Caption")',
      "```md",
      "[Stay relative](/docs/in-code/)",
      "```",
      "Inline `[Stay relative](/docs/inline/)` stays untouched.",
    ].join("\n");

    const out = absolutizeMarkdownLinks(input, (url) => url, "https://www.tisty.app");
    assert.ok(out.includes("See [Install](https://www.tisty.app/docs/installation/)."));
    assert.ok(out.includes("Read (see [Documents](https://www.tisty.app/docs/documents/))."));
    assert.ok(out.includes('With title [Guide](https://www.tisty.app/docs/guide/ "The Guide").'));
    assert.ok(out.includes('![Shot](https://www.tisty.app/docs-assets/shot.webp "Caption")'));
    assert.ok(out.includes("[Stay relative](/docs/in-code/)"));
    assert.ok(out.includes("`[Stay relative](/docs/inline/)`"));
    assert.deepEqual(findLlmsMarkupIssues(out), []);
  });

  it("cleans raw HTML tags and comments while preserving nested 4-backtick fences and multi-backtick inline code", () => {
    const input = [
      '<div align="center">',
      '  <p><em>Everything local.</em> See <a href="https://www.copanda.app/">CoPanda</a>.<br/>Line two.</p>',
      "</div>",
      "<!-- internal screenshot note -->",
      "",
      "Typing `` ``` `` at the start of a line or `<!-- keep -->` or `tisty/<version>` stays intact.",
      "",
      "````markdown",
      "```widget",
      '<div class="stat"><small>This month</small><b>42</b></div>',
      "```",
      "````",
      "",
      "Values < 5 and <version> remain intact.",
    ].join("\n");

    const cleaned = cleanMarkdownForLlms(input);
    assert.ok(cleaned.includes("*Everything local.*"));
    assert.ok(cleaned.includes("[CoPanda](https://www.copanda.app/)"));
    assert.ok(!cleaned.includes("internal screenshot note"));
    assert.ok(cleaned.includes("Typing `` ``` `` at the start"));
    assert.ok(cleaned.includes("`<!-- keep -->`"));
    assert.ok(cleaned.includes("`tisty/<version>`"));
    assert.ok(cleaned.includes('<div class="stat"><small>This month</small><b>42</b></div>'));
    assert.ok(cleaned.includes("Values < 5 and <version> remain intact."));
    assert.deepEqual(findLlmsMarkupIssues(cleaned), []);
  });

  it("strips local relative images when stripLocalImages is enabled", () => {
    const input = [
      "Intro paragraph.",
      "",
      '![A screenshot](./agents.webp "Caption here")',
      "",
      "![Another](./rules.webp)",
      "",
      "![Absolute stays](https://www.tisty.app/docs-assets/pic.webp)",
      "",
      "Closing paragraph.",
    ].join("\n");

    const cleaned = cleanMarkdownForLlms(input, { stripLocalImages: true });
    assert.ok(!cleaned.includes("./agents.webp"));
    assert.ok(!cleaned.includes("./rules.webp"));
    assert.ok(cleaned.includes("https://www.tisty.app/docs-assets/pic.webp"));
    assert.ok(!cleaned.includes("\n\n\n"));
    assert.deepEqual(findLlmsMarkupIssues(cleaned), []);
  });

  it("estimates tokens using ceil(chars / 4)", () => {
    assert.equal(estimateTokens(""), 0);
    assert.equal(estimateTokens("1234"), 1);
    assert.equal(estimateTokens("12345"), 2);
  });

  it("extracts URLs including titled links while ignoring fenced and inline code, even after inline triple backticks", () => {
    const sample = [
      "# Title",
      "",
      "Source: https://www.tisty.app/privacy/",
      "",
      "Typing `` ``` `` must not invert fence parity.",
      "- [Docs](https://www.tisty.app/docs/)",
      '- [Titled](https://www.tisty.app/docs/guide/ "Guide title")',
      "- Inline `[FakeInline](https://www.tisty.app/fake-inline/)` ignored.",
      "",
      "````md",
      "```",
      "- [FakeFenced](https://www.tisty.app/fake-fenced/)",
      "```",
      "````",
      "",
      "- [AfterFence](https://www.tisty.app/es/llms.txt)",
    ].join("\n");

    assert.deepEqual(extractUrlsFromLlms(sample), [
      "https://www.tisty.app/docs/",
      "https://www.tisty.app/docs/guide/",
      "https://www.tisty.app/es/llms.txt",
      "https://www.tisty.app/privacy/",
    ]);
  });

  it("detects malformed links, raw HTML, HTML comments, local relative images, and bare list URLs outside code", () => {
    assert.ok(findLlmsMarkupIssues("Broken [Install](https://www.tisty.app/docs/)).").length > 0);
    assert.ok(findLlmsMarkupIssues("Has <div>raw</div> html").length > 0);
    assert.ok(findLlmsMarkupIssues("Has <!-- comment -->").length > 0);
    assert.ok(findLlmsMarkupIssues("Has ![img](./local.webp)").length > 0);
    assert.ok(findLlmsMarkupIssues("- Direct download: https://www.tisty.app/download/").some((m) => /bare URL in list item/.test(m)));
    assert.ok(findLlmsMarkupIssues("- https://www.tisty.app/docs/").some((m) => /bare URL in list item/.test(m)));
    assert.deepEqual(
      findLlmsMarkupIssues(
        "- [Docs](https://www.tisty.app/docs/)\n- [![Badge](https://www.tisty.app/badge.svg)](https://www.tisty.app/)\n- CLI: `gemini extensions install https://github.com/rgment-dev/mcp-plugins`",
      ),
      [],
    );
  });
});
