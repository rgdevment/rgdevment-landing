import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { REPOS, feedOf, redirects, updates } from "../src/hosts.ts";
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

  it("is the only 302 the SEO check lets through", () => {
    assert.deepEqual(parseRedirectSources(updates(null) + updates("tisty")).temporary, []);
    assert.equal(parseRedirectSources("/tmp/ / 302\n").temporary.length, 1);
  });
});
