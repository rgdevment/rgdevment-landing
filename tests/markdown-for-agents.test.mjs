import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";
import { buildRoutesJson, htmlToMarkdown, writeMarkdownPages } from "../scripts/markdown-for-agents.mjs";
import { markdownAssetPath, onRequest, prefersMarkdown } from "../functions/_middleware.js";

const DOMAIN = "https://www.tisty.app";

function pageHtml({
  title = "Tisty guide",
  description = "Local notes and Markdown diagrams.",
  canonical = `${DOMAIN}/docs/guide/`,
  lang = "en",
  robots = "index, follow",
  main = "<div data-pagefind-body><h1>Guide</h1><p>Hello world from Tisty.</p></div>",
} = {}) {
  return [
    "<!doctype html>",
    `<html lang="${lang}">`,
    "<head>",
    `<title>${title}</title>`,
    `<meta name="description" content="${description}">`,
    `<meta name="robots" content="${robots}">`,
    canonical ? `<link rel="canonical" href="${canonical}">` : "",
    "</head>",
    `<body>${main.includes("<main") ? main : `<main>${main}</main>`}</body>`,
    "</html>",
  ].join("\n");
}

describe("markdown-for-agents: htmlToMarkdown", () => {
  it("emits YAML front matter with title, description, url, and lang", () => {
    const md = htmlToMarkdown(
      pageHtml({
        title: 'Notes &amp; "Diagrams"',
        description: "Keep plain Markdown on disk — zero lock-in.",
        canonical: `${DOMAIN}/es/guia/`,
        lang: "es",
        main: '<div data-pagefind-body><h1>Guía</h1><p>Texto inicial.</p></div>',
      }),
      { domain: DOMAIN },
    );

    assert.ok(md);
    assert.match(
      md,
      /^---\ntitle: "Notes & \\"Diagrams\\""\ndescription: "Keep plain Markdown on disk — zero lock-in\."\nurl: "https:\/\/www\.tisty\.app\/es\/guia\/"\nlang: "es"\n---\n\n# Guía\n\nTexto inicial\.\n$/,
    );
  });

  it("returns null for noindex pages or pages without <main>", () => {
    assert.equal(htmlToMarkdown(pageHtml({ robots: "noindex, follow" }), { domain: DOMAIN }), null);
    assert.equal(htmlToMarkdown(pageHtml({ robots: "noindex" }), { domain: DOMAIN }), null);
    assert.equal(
      htmlToMarkdown("<html><head><title>No main</title></head><body><p>Body</p></body></html>", { domain: DOMAIN }),
      null,
    );
  });

  it("extracts data-pagefind-body and skips doc sidebar <aside> and <nav>", () => {
    const html = pageHtml({
      main: `
        <main>
          <aside class="docs-sidebar"><p>Sidebar links</p></aside>
          <nav aria-label="Breadcrumb"><a href="/">Home</a></nav>
          <article data-pagefind-body>
            <h1>Install Tisty</h1>
            <nav aria-label="Table of contents"><a href="#step-1">Step 1</a></nav>
            <aside><p>Related aside note</p></aside>
            <p>Download the installer for your OS.</p>
          </article>
        </main>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes("# Install Tisty"));
    assert.ok(md.includes("Download the installer for your OS."));
    assert.ok(!md.includes("Sidebar links"));
    assert.ok(!md.includes("Breadcrumb"));
    assert.ok(!md.includes("Table of contents"));
    assert.ok(!md.includes("Related aside note"));
  });

  it("renders <dl> with nested <div> wrappers and avoids double punctuation on questions", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h1>FAQ</h1>
          <dl>
            <div class="faq-row">
              <dt>Does Tisty work offline?</dt>
              <dd>Yes, everything stays on your machine.</dd>
            </div>
            <div class="faq-row">
              <dt>License</dt>
              <dd>MIT open source.</dd>
            </div>
          </dl>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes("- **Does Tisty work offline?** Yes, everything stays on your machine."));
    assert.ok(!md.includes("offline?:"));
    assert.ok(md.includes("- **License:** MIT open source."));
  });

  it("renders <table> including thead.sr-only.md:not-sr-only", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h1>Compare</h1>
          <table>
            <thead class="sr-only md:not-sr-only">
              <tr><th>Feature</th><th>Tisty</th><th>Other</th></tr>
            </thead>
            <tbody>
              <tr><td>Storage</td><td>Local | Plain</td><td>Cloud</td></tr>
            </tbody>
          </table>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes("| Feature | Tisty | Other |\n| --- | --- | --- |\n| Storage | Local \\| Plain | Cloud |"));
  });

  it("renders <pre><code> fenced code blocks with language and tilde fallback", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h1>Code</h1>
          <pre data-language="bash"><code>npm run build\necho "ok"</code></pre>
          <pre><code class="language-markdown">Here is \`\`\`js\nconsole.log(1)\n\`\`\` inside.</code></pre>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes('```bash\nnpm run build\necho "ok"\n```'));
    assert.ok(md.includes("~~~~markdown\nHere is ```js\nconsole.log(1)\n``` inside.\n~~~~"));
  });

  it("renders callout <aside class=\"callout\"> as a blockquote", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h1>Notes</h1>
          <aside class="callout callout-tip">
            <p class="callout-title">Tip</p>
            <p>Back up your vault regularly.</p>
          </aside>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes("> Tip\n>\n> Back up your vault regularly."));
  });

  it("renders nested ordered and unordered lists and decodes entities", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h1>Steps &amp; Options</h1>
          <p>Fast &mdash; local &rarr; private &hellip; &#x27;quoted&#x27; &#8211; done.</p>
          <ol>
            <li>Open <a href="/docs/install/">Install</a></li>
            <li>
              Configure:
              <ul>
                <li>Enable <code>sync</code></li>
                <li>Set theme</li>
              </ul>
            </li>
          </ol>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes("# Steps & Options"));
    assert.ok(md.includes("Fast — local → private … 'quoted' – done."));
    assert.ok(
      md.includes(
        "1. Open [Install](https://www.tisty.app/docs/install/)\n2. Configure:\n  - Enable `sync`\n  - Set theme",
      ),
    );
  });

  it("renders multi-line <code class=\"grid\"> with child <span>s as a fenced code block", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h1>Install via CLI</h1>
          <code class="grid gap-1 font-mono">
            <span>brew install --cask tisty</span>
            <span>tisty --version</span>
          </code>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes("```\nbrew install --cask tisty\ntisty --version\n```"));
  });

  it("preserves structured blocks (<pre>, <table>, <blockquote>, multi-line <code>) inside <li>", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h1>Setup</h1>
          <ol>
            <li>
              Install with Homebrew:
              <code class="grid">
                <span>brew tap rgment-dev/tap</span>
                <span>brew install --cask tisty</span>
              </code>
            </li>
            <li>
              Check config:
              <pre data-language="json"><code>{"local": true}</code></pre>
            </li>
            <li>
              Compare modes:
              <table>
                <thead><tr><th>Mode</th><th>Scope</th></tr></thead>
                <tbody><tr><td>Local</td><td>Disk</td></tr></tbody>
              </table>
            </li>
            <li>
              Note:
              <blockquote><p>No cloud sync required.</p></blockquote>
            </li>
          </ol>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(
      md.includes(
        "1. Install with Homebrew:\n  ```\n  brew tap rgment-dev/tap\n  brew install --cask tisty\n  ```",
      ),
    );
    assert.ok(md.includes('2. Check config:\n  ```json\n  {"local": true}\n  ```'));
    assert.ok(md.includes("3. Compare modes:\n  | Mode | Scope |\n  | --- | --- |\n  | Local | Disk |"));
    assert.ok(md.includes("4. Note:\n  > No cloud sync required."));
  });

  it("preserves spacing around <strong>/<em>, inline boundaries, flushInline(), and em-dashes", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h1>Spacing</h1>
          <p>Keep<strong> plain </strong>files —<em> always</em> readable.</p>
          <p><span>Alpha</span>—<span>Beta</span></p>
          <section><a href="/docs/a/">One</a><span>two</span>—<span>three</span></section>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes("Keep **plain** files — *always* readable."));
    assert.ok(md.includes("Alpha — Beta"));
    assert.ok(md.includes("[One](https://www.tisty.app/docs/a/) two — three"));
  });

  it("strips <script>, <style>, <svg>, aria-hidden=\"true\", data-nosnippet, and .heading-anchor", () => {
    const html = pageHtml({
      main: `
        <div data-pagefind-body>
          <h2 id="intro">Introduction<a class="heading-anchor" aria-hidden="true" href="#intro">#</a></h2>
          <script>window.__secret = "leak";</script>
          <style>.hidden { display: none; }</style>
          <svg viewBox="0 0 10 10"><title>Icon</title><path d="M0 0h10v10"/></svg>
          <span aria-hidden="true">Decorative badge</span>
          <div data-nosnippet><p>Snippet-excluded banner</p></div>
          <p hidden>Hidden paragraph</p>
          <p>Visible content stays.</p>
        </div>
      `,
    });

    const md = htmlToMarkdown(html, { domain: DOMAIN });
    assert.ok(md);
    assert.ok(md.includes("## Introduction"));
    assert.ok(md.includes("Visible content stays."));
    assert.ok(!md.includes("__secret"));
    assert.ok(!md.includes("display: none"));
    assert.ok(!md.includes("Icon"));
    assert.ok(!md.includes("Decorative badge"));
    assert.ok(!md.includes("Snippet-excluded banner"));
    assert.ok(!md.includes("Hidden paragraph"));
    assert.ok(!md.includes("Introduction#"));
  });
});

describe("markdown-for-agents: writeMarkdownPages & buildRoutesJson", () => {
  let tmpDir;

  after(() => {
    if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("writes index.md for indexable pages and skips noindex, 404.html, _astro, and pagefind", () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "md-pages-"));
    fs.mkdirSync(path.join(tmpDir, "docs", "install"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "es", "privacidad"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "_astro"), { recursive: true });
    fs.mkdirSync(path.join(tmpDir, "pagefind"), { recursive: true });

    fs.writeFileSync(
      path.join(tmpDir, "index.html"),
      pageHtml({ canonical: `${DOMAIN}/`, main: "<div data-pagefind-body><h1>Home</h1><p>Welcome.</p></div>" }),
    );
    fs.writeFileSync(
      path.join(tmpDir, "docs", "install", "index.html"),
      pageHtml({ canonical: `${DOMAIN}/docs/install/`, main: "<div data-pagefind-body><h1>Install</h1><p>Steps.</p></div>" }),
    );
    fs.writeFileSync(
      path.join(tmpDir, "es", "privacidad", "index.html"),
      pageHtml({ robots: "noindex, follow", canonical: `${DOMAIN}/privacy/`, lang: "es" }),
    );
    fs.writeFileSync(
      path.join(tmpDir, "404.html"),
      pageHtml({ robots: "noindex", canonical: "" }),
    );
    fs.writeFileSync(path.join(tmpDir, "_astro", "index.html"), pageHtml({ canonical: `${DOMAIN}/_astro/` }));
    fs.writeFileSync(path.join(tmpDir, "pagefind", "index.html"), pageHtml({ canonical: `${DOMAIN}/pagefind/` }));

    const count = writeMarkdownPages(tmpDir, DOMAIN);
    assert.equal(count, 2);
    assert.equal(fs.existsSync(path.join(tmpDir, "index.md")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "docs", "install", "index.md")), true);
    assert.equal(fs.existsSync(path.join(tmpDir, "es", "privacidad", "index.md")), false);
    assert.equal(fs.existsSync(path.join(tmpDir, "404.md")), false);
    assert.equal(fs.existsSync(path.join(tmpDir, "_astro", "index.md")), false);
    assert.equal(fs.existsSync(path.join(tmpDir, "pagefind", "index.md")), false);
  });

  it("buildRoutesJson returns valid Cloudflare Pages routing config within 100 rules", () => {
    const routes = buildRoutesJson();
    assert.equal(routes.version, 1);
    assert.deepEqual(routes.include, ["/*"]);
    assert.ok(Array.isArray(routes.exclude));
    assert.ok(routes.exclude.includes("/_astro/*"));
    assert.ok(routes.include.length + routes.exclude.length <= 100);
  });
});

describe("markdown-for-agents: Cloudflare Pages middleware", () => {
  it("prefersMarkdown handles RFC 9110 q-weights accurately", () => {
    assert.equal(prefersMarkdown("text/markdown"), true);
    assert.equal(prefersMarkdown("text/markdown, text/html;q=0.9"), true);
    assert.equal(prefersMarkdown("text/html;q=0.8, text/markdown;q=0.8"), true);
    assert.equal(prefersMarkdown("text/html, text/markdown;q=0.5"), false);
    assert.equal(prefersMarkdown("*/*"), false);
    assert.equal(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"), false);
    assert.equal(prefersMarkdown("text/markdown;q=0"), false);
    assert.equal(prefersMarkdown("text/markdown;q=invalid"), false);
    assert.equal(prefersMarkdown(null), false);
    assert.equal(prefersMarkdown(""), false);
  });

  it("markdownAssetPath maps clean routes to index.md and rejects non-canonical, static, and API paths", () => {
    assert.equal(markdownAssetPath("/"), "/index.md");
    assert.equal(markdownAssetPath("/es"), "/es/index.md");
    assert.equal(markdownAssetPath("/es/"), "/es/index.md");
    assert.equal(markdownAssetPath("/es///"), null);
    assert.equal(markdownAssetPath("/compare/ditto/"), "/compare/ditto/index.md");
    assert.equal(markdownAssetPath("docs/guide"), null);
    assert.equal(markdownAssetPath("//evil.example/"), null);
    assert.equal(markdownAssetPath("/docs//guide/"), null);
    assert.equal(markdownAssetPath("/api/contact"), null);
    assert.equal(markdownAssetPath("/robots.txt"), null);
    assert.equal(markdownAssetPath("/index.md"), null);
    assert.equal(markdownAssetPath("/_astro/app.js"), null);
  });

  it("onRequest serves GET and HEAD with text/markdown, token count, Content-Signal, and security headers", async () => {
    const mdBody = "---\ntitle: \"Tisty\"\n---\n\n# Tisty\n\nLocal notes.\n";
    let fetchedAssetUrl = null;
    const makeCtx = (method, accept = "text/markdown, text/html;q=0.9") => ({
      request: new Request("https://www.tisty.app/docs/guide/", {
        method,
        headers: { Accept: accept },
      }),
      env: {
        ASSETS: {
          fetch: async (req) => {
            fetchedAssetUrl = req.url;
            return new Response(mdBody, {
              status: 200,
              headers: { "Content-Type": "text/markdown; charset=utf-8" },
            });
          },
        },
      },
      next: async () => new Response("<html>fallback</html>", { status: 200, headers: { "Content-Type": "text/html" } }),
    });

    const getRes = await onRequest(makeCtx("GET"));
    assert.equal(fetchedAssetUrl, "https://www.tisty.app/docs/guide/index.md");
    assert.equal(getRes.status, 200);
    assert.equal(getRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
    assert.equal(getRes.headers.get("Vary"), "Accept");
    assert.equal(getRes.headers.get("x-markdown-tokens"), String(Math.max(1, Math.ceil(mdBody.length / 4))));
    assert.equal(getRes.headers.get("Content-Signal"), "ai-train=yes, search=yes, ai-input=yes");
    assert.equal(getRes.headers.get("Cache-Control"), "private, no-store");
    assert.equal(getRes.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(getRes.headers.get("X-Frame-Options"), "DENY");
    assert.equal(getRes.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
    assert.equal(getRes.headers.get("Permissions-Policy"), "camera=(), microphone=(), geolocation=()");
    assert.equal(getRes.headers.get("Strict-Transport-Security"), "max-age=31536000; includeSubDomains");
    assert.equal(await getRes.text(), mdBody);

    const headRes = await onRequest(makeCtx("HEAD"));
    assert.equal(headRes.status, 200);
    assert.equal(headRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
    assert.equal(headRes.headers.get("x-markdown-tokens"), String(Math.max(1, Math.ceil(mdBody.length / 4))));
    assert.equal(await headRes.text(), "");
  });

  it("onRequest falls through to next() on non-markdown Accept, POST, missing asset, HTML fallback, or missing front matter", async () => {
    const nextSentinel = () => new Response("from-next", { status: 200 });

    const nonMd = await onRequest({
      request: new Request("https://www.tisty.app/", { headers: { Accept: "text/html, */*;q=0.8" } }),
      env: { ASSETS: { fetch: () => { throw new Error("should not fetch"); } } },
      next: async () => nextSentinel(),
    });
    assert.equal(await nonMd.text(), "from-next");

    const postReq = await onRequest({
      request: new Request("https://www.tisty.app/", { method: "POST", headers: { Accept: "text/markdown" } }),
      env: { ASSETS: { fetch: () => { throw new Error("should not fetch"); } } },
      next: async () => nextSentinel(),
    });
    assert.equal(await postReq.text(), "from-next");

    const missingAsset = await onRequest({
      request: new Request("https://www.tisty.app/missing/", { headers: { Accept: "text/markdown" } }),
      env: { ASSETS: { fetch: async () => new Response("Not Found", { status: 404 }) } },
      next: async () => nextSentinel(),
    });
    assert.equal(await missingAsset.text(), "from-next");

    const htmlFallback = await onRequest({
      request: new Request("https://www.tisty.app/es/privacidad/", { headers: { Accept: "text/markdown" } }),
      env: {
        ASSETS: {
          fetch: async () => new Response("---\ntitle: Fake\n---\n", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }),
        },
      },
      next: async () => nextSentinel(),
    });
    assert.equal(await htmlFallback.text(), "from-next");

    const noFrontMatter = await onRequest({
      request: new Request("https://www.tisty.app/raw/", { headers: { Accept: "text/markdown" } }),
      env: {
        ASSETS: {
          fetch: async () => new Response("# Heading without front matter\n", { status: 200, headers: { "Content-Type": "text/markdown" } }),
        },
      },
      next: async () => nextSentinel(),
    });
    assert.equal(await noFrontMatter.text(), "from-next");

    const doubleSlash = await onRequest({
      request: new Request("https://www.tisty.app//evil.example/", { headers: { Accept: "text/markdown" } }),
      env: { ASSETS: { fetch: () => { throw new Error("should not fetch"); } } },
      next: async () => nextSentinel(),
    });
    assert.equal(await doubleSlash.text(), "from-next");

    const tripleSlash = await onRequest({
      request: new Request("https://www.tisty.app/es///", { headers: { Accept: "text/markdown" } }),
      env: { ASSETS: { fetch: () => { throw new Error("should not fetch"); } } },
      next: async () => nextSentinel(),
    });
    assert.equal(await tripleSlash.text(), "from-next");
  });
});
