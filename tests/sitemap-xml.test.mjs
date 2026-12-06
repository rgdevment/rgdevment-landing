import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { escapeXml, renderSitemapXml } from "../scripts/sitemap-xml.mjs";

function simulateIndexNowPairs(xml) {
  const pairs = [];
  let u = "";
  let m = "";
  for (const line of xml.split(/\r?\n/)) {
    const fields = line.split(/[<>]/);
    if (line.includes("<loc>")) u = fields[2] ?? "";
    if (line.includes("<lastmod>")) m = fields[2] ?? "";
    if (line.includes("</url>")) {
      pairs.push(`${u} ${m}`);
      u = "";
      m = "";
    }
  }
  return pairs.sort();
}

describe("sitemap-xml", () => {
  it("escapes XML special characters", () => {
    assert.equal(escapeXml(`A & B <tag attr="1" alt='2'>`), "A &amp; B &lt;tag attr=&quot;1&quot; alt=&apos;2&apos;&gt;");
    assert.equal(escapeXml(null), "");
    assert.equal(escapeXml(undefined), "");
  });

  it("renders standard sitemap without image or video namespaces when no media is present", () => {
    const xml = renderSitemapXml([
      {
        loc: "https://example.com/",
        lastmod: "2026-12-06",
        priority: "1.0",
        alternates: [
          { hreflang: "en", href: "https://example.com/" },
          { hreflang: "es", href: "https://example.com/es/" },
          { hreflang: "x-default", href: "https://example.com/" },
        ],
      },
    ]);

    assert.ok(xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'));
    assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
    assert.ok(!xml.includes("xmlns:image="));
    assert.ok(!xml.includes("xmlns:video="));
    assert.ok(xml.includes("<loc>https://example.com/</loc>"));
    assert.ok(xml.includes("<lastmod>2026-12-06</lastmod>"));
  });

  it("adds xmlns:image and xmlns:video conditionally, deduplicates media, and rounds video:duration", () => {
    const xmlImageOnly = renderSitemapXml([
      {
        loc: "https://example.com/gallery/",
        lastmod: "2026-12-06",
        priority: "0.7",
        images: [
          { loc: "https://example.com/a.webp", title: "A & B", caption: "Cap <1>" },
          { loc: "https://example.com/a.webp", title: "Duplicate" },
          { loc: "https://example.com/b.webp" },
        ],
      },
    ]);

    assert.ok(xmlImageOnly.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
    assert.ok(!xmlImageOnly.includes("xmlns:video="));
    assert.equal((xmlImageOnly.match(/<image:image>/g) ?? []).length, 2);
    assert.ok(xmlImageOnly.includes("<image:caption>Cap &lt;1&gt;</image:caption>"));
    assert.ok(xmlImageOnly.includes("<image:title>A &amp; B</image:title>"));
    assert.ok(xmlImageOnly.indexOf("<image:caption>") < xmlImageOnly.indexOf("<image:title>"));

    const xmlWithVideo = renderSitemapXml([
      {
        loc: "https://example.com/news/post/",
        lastmod: "2026-12-06",
        priority: "0.5",
        images: [{ loc: "https://example.com/poster.webp", title: "Poster" }],
        videos: [
          {
            thumbnailLoc: "https://example.com/poster.webp",
            title: "Clip & Demo",
            description: "Watch it",
            contentLoc: "https://example.com/clip.mp4",
            duration: 14.6,
            publicationDate: "2026-12-06",
          },
          {
            thumbnailLoc: "https://example.com/poster.webp",
            title: "Duplicate Clip",
            description: "Ignored",
            contentLoc: "https://example.com/clip.mp4",
            duration: 99,
          },
          {
            thumbnailLoc: "https://example.com/short-poster.webp",
            title: "Short Clip",
            description: "Sub-second",
            contentLoc: "https://example.com/short.mp4",
            duration: 0.3,
          },
        ],
      },
    ]);

    assert.ok(xmlWithVideo.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
    assert.ok(xmlWithVideo.includes('xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"'));
    assert.equal((xmlWithVideo.match(/<video:video>/g) ?? []).length, 2);
    assert.ok(xmlWithVideo.includes("<video:duration>15</video:duration>"));
    assert.ok(xmlWithVideo.includes("<video:duration>1</video:duration>"));
    assert.ok(xmlWithVideo.includes("<video:title>Clip &amp; Demo</video:title>"));
  });

  it("rejects invalid lastmod dates", () => {
    assert.throws(
      () =>
        renderSitemapXml([
          {
            loc: "https://example.com/bad/",
            lastmod: "2026-02-30",
            priority: "0.5",
          },
        ]),
      /invalid lastmod/i,
    );
  });

  it("emits no extra <loc> inside image or video blocks so scripts/indexnow.sh pairs() stays accurate", () => {
    const xml = renderSitemapXml([
      {
        loc: "https://example.com/",
        lastmod: "2026-12-01",
        priority: "1.0",
        images: [{ loc: "https://example.com/hero.webp", title: "Hero" }],
      },
      {
        loc: "https://example.com/news/video/",
        lastmod: "2026-12-05",
        priority: "0.5",
        images: [{ loc: "https://example.com/poster.webp", title: "Poster" }],
        videos: [
          {
            thumbnailLoc: "https://example.com/poster.webp",
            title: "Video",
            description: "Demo",
            contentLoc: "https://example.com/video.mp4",
            duration: 12,
            publicationDate: "2026-12-05",
          },
        ],
      },
    ]);

    assert.equal((xml.match(/<loc>/g) ?? []).length, 2);
    assert.deepEqual(simulateIndexNowPairs(xml), [
      "https://example.com/ 2026-12-01",
      "https://example.com/news/video/ 2026-12-05",
    ]);
  });
});
