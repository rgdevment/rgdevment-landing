import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ART_TERMS, REPOS, feedOf, redirects, updates } from "../src/hosts.ts";
import { parseRedirectSources } from "../scripts/seo-checks.mjs";

const RAW = "https://raw.githubusercontent.com/rgdevment";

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

describe("art redirect", () => {
  const lines = redirects().trim().split("\n");
  const rules = lines.filter((l) => /^\/art\/? /.test(l));

  it("sends /art, with and without the slash, to the annexes with a 302", () => {
    assert.deepEqual(rules, [`/art ${ART_TERMS} 302`, `/art/ ${ART_TERMS} 302`]);
  });

  it("is not captured by an earlier wildcard rule", () => {
    const earlier = lines.slice(0, lines.indexOf(rules[0])).map((l) => l.split(" ")[0]);
    for (const from of earlier.filter((one) => one.endsWith("*"))) assert.ok(!"/art/".startsWith(from.slice(0, -1)), from);
  });

  it("passes the SEO check, without opening it to other paths under /art", () => {
    assert.deepEqual(parseRedirectSources(redirects()).temporary, []);
    assert.equal(parseRedirectSources("/artist / 302\n").temporary.length, 1);
  });
});
