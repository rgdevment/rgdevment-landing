import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ART_REDIRECTS, ART_RELEASE, ART_REPO, REPOS, feedOf, redirects, updates } from "../src/hosts.ts";
import { parseRedirectSources } from "../scripts/seo-checks.mjs";

const RAW = "https://raw.githubusercontent.com/rgment-dev";

describe("update redirects", () => {
  it("sends a product's own site to its manifest branch with a 302", () => {
    assert.equal(updates("tisty"), `/update/* ${RAW}/Tisty/manifest/:splat 302\n`);
    assert.equal(updates("tabear"), `/update/* ${RAW}/LinkUnbound/manifest/:splat 302\n`);
    assert.equal(updates("copanda"), `/update/* ${RAW}/CopyPaste/manifest/:splat 302\n`);
  });

  it("gives the main site one rule per product, straight to GitHub", () => {
    assert.deepEqual(updates(null).trim().split("\n"), [
      `/update/tisty/* ${RAW}/Tisty/manifest/:splat 302`,
      `/update/tabear/* ${RAW}/LinkUnbound/manifest/:splat 302`,
      `/update/copanda/* ${RAW}/CopyPaste/manifest/:splat 302`,
    ]);
  });

  it("puts the update rules first in the main site, before /tisty/* reaches tisty.app", () => {
    const lines = redirects().trim().split("\n");
    assert.match(lines[0], /^\/update\/tisty\/\*/);
    assert.ok(lines.findIndex((l) => l.startsWith("/tisty/*")) > 2);
    assert.ok(!lines.some((l) => l.startsWith("/update/") && l.includes("tisty.app")));
  });

  it("takes the repo name from a single place", () => {
    for (const [name, repo] of Object.entries(REPOS)) assert.equal(feedOf(name), `${RAW}/${repo}/manifest`);
  });

  it("is one of the only 302s the SEO check lets through", () => {
    assert.deepEqual(parseRedirectSources(updates(null) + updates("tisty")).temporary, []);
    assert.equal(parseRedirectSources("/tmp/ / 302\n").temporary.length, 1);
  });
});

describe("art redirects", () => {
  const TERMS = `https://github.com/${ART_REPO}`;
  const ANNEX = `https://raw.githubusercontent.com/${ART_REPO}/${ART_RELEASE}/annexes`;
  const [, VERSION] = ART_RELEASE.match(/^v(\d+\.\d+)\.\d+$/);
  const EXPECTED = {
    "/art": TERMS,
    "/art/agpl": `${ANNEX}/ART-${VERSION}-AGPL-3.0.md`,
    "/art/gpl": `${ANNEX}/ART-${VERSION}-GPL-3.0.md`,
    "/art/mit": `${ANNEX}/ART-${VERSION}-MIT.md`,
  };
  const lines = redirects().trim().split("\n");
  const rules = lines.filter((l) => /^\/art[/ ]/.test(l));

  for (const [path, to] of Object.entries(EXPECTED)) {
    it(`sends ${path}, with and without the slash, to its file with a 302`, () => {
      for (const from of [path, `${path}/`]) assert.deepEqual(rules.filter((l) => l.startsWith(`${from} `)), [`${from} ${to} 302`]);
    });
  }

  it("has no other rule under /art", () => {
    assert.equal(rules.length, Object.keys(EXPECTED).length * 2);
  });

  it("is not captured by an earlier wildcard rule", () => {
    const wildcards = lines.slice(0, lines.indexOf(rules[0])).map((l) => l.split(" ")[0]).filter((one) => one.endsWith("*"));
    for (const path of Object.keys(ART_REDIRECTS))
      for (const from of wildcards) assert.ok(!path.startsWith(from.slice(0, -1)), `${from} captures ${path}`);
  });

  it("passes the SEO check, without opening it to other paths under /art", () => {
    assert.deepEqual(parseRedirectSources(redirects()).temporary, []);
    assert.equal(parseRedirectSources("/artist / 302\n/art/other / 302\n").temporary.length, 2);
  });
});
