import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const URLS = {
  bluesky: "https://bsky.app/profile/rgment.dev",
  mastodon: "https://mastodon.social/@rgdevment",
  reddit: "https://www.reddit.com/user/rgdevment/",
};

describe("footer socials", () => {
  const site = read("src/site.ts");
  const layout = read("src/layouts/Layout.astro");

  it("declares the exact profile URLs in AUTHOR", () => {
    for (const [key, url] of Object.entries(URLS)) {
      assert.match(site, new RegExp(`${key}:\\s*"${url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    }
  });

  it("lists the new profiles in the Person sameAs, without LinkedIn", () => {
    const sameAs = layout.match(/sameAs:\s*\[([^\]]*)\]/)?.[1] ?? "";
    assert.ok(!sameAs.includes("linkedin"));
    for (const key of ["bluesky", "mastodon", "reddit"]) {
      assert.ok(sameAs.includes(`AUTHOR.${key}`), `sameAs lacks AUTHOR.${key}`);
    }
  });

  it("no longer mentions LinkedIn anywhere in the sources", () => {
    for (const file of ["src/site.ts", "src/layouts/Layout.astro", "src/components/PortfolioPage.astro", "src/content/portfolio.ts", "src/llms.txt", "src/llms-es.txt"]) {
      assert.ok(!/linkedin/i.test(read(file)), `${file} mentions LinkedIn`);
    }
  });

  it("lists the new profiles in llms.txt and llms-es.txt", () => {
    for (const file of ["src/llms.txt", "src/llms-es.txt"]) {
      const text = read(file);
      for (const url of Object.values(URLS)) assert.ok(text.includes(url), `${file} lacks ${url}`);
    }
  });

  it("renders exactly 5 rel=me footer links in the built home", { skip: !existsSync(new URL("../dist/index.html", import.meta.url)) }, () => {
    const html = read("dist/index.html");
    const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>"));
    assert.equal(footer.match(/<a [^>]*rel="me noopener"/g)?.length, 5);
  });
});
