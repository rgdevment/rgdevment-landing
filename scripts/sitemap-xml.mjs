import { isCalendarDate } from "./dates.mjs";

const BREAK = "\n";

export function escapeXml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderImages(images) {
  if (!images?.length) return [];
  const seen = new Set();
  const rows = [];
  for (const image of images) {
    if (!image?.loc || seen.has(image.loc)) continue;
    seen.add(image.loc);
    rows.push("    <image:image>");
    rows.push(`      <image:loc>${escapeXml(image.loc)}</image:loc>`);
    if (image.caption) rows.push(`      <image:caption>${escapeXml(image.caption)}</image:caption>`);
    if (image.title) rows.push(`      <image:title>${escapeXml(image.title)}</image:title>`);
    rows.push("    </image:image>");
  }
  return rows;
}

function renderVideos(videos) {
  if (!videos?.length) return [];
  const seen = new Set();
  const rows = [];
  for (const video of videos) {
    if (!video?.thumbnailLoc || !video?.contentLoc || !video?.title || !video?.description) continue;
    if (seen.has(video.contentLoc)) continue;
    seen.add(video.contentLoc);
    rows.push("    <video:video>");
    rows.push(`      <video:thumbnail_loc>${escapeXml(video.thumbnailLoc)}</video:thumbnail_loc>`);
    rows.push(`      <video:title>${escapeXml(video.title)}</video:title>`);
    rows.push(`      <video:description>${escapeXml(video.description)}</video:description>`);
    rows.push(`      <video:content_loc>${escapeXml(video.contentLoc)}</video:content_loc>`);
    if (typeof video.duration === "number" && Number.isFinite(video.duration) && video.duration > 0) {
      rows.push(`      <video:duration>${Math.max(1, Math.round(video.duration))}</video:duration>`);
    }
    if (video.publicationDate) {
      rows.push(`      <video:publication_date>${escapeXml(video.publicationDate)}</video:publication_date>`);
    }
    rows.push("    </video:video>");
  }
  return rows;
}

export function renderSitemapXml(items) {
  const hasImages = items.some((one) => one.images?.some((img) => Boolean(img?.loc)));
  const hasVideos = items.some((one) =>
    one.videos?.some((vid) => Boolean(vid?.thumbnailLoc && vid?.contentLoc && vid?.title && vid?.description)),
  );

  const attrs = [
    'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    'xmlns:xhtml="http://www.w3.org/1999/xhtml"',
    ...(hasImages ? ['xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'] : []),
    ...(hasVideos ? ['xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"'] : []),
  ];

  const urls = items
    .map((item) => {
      if (!isCalendarDate(item.lastmod)) {
        throw new Error(`sitemap: invalid lastmod "${item.lastmod}" for "${item.loc}"`);
      }
      const alternates = (item.alternates ?? []).map(
        (alt) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}"/>`,
      );
      const rows = [
        "  <url>",
        `    <loc>${escapeXml(item.loc)}</loc>`,
        ...alternates,
        `    <lastmod>${item.lastmod}</lastmod>`,
        `    <priority>${escapeXml(item.priority)}</priority>`,
        ...renderImages(item.images),
        ...renderVideos(item.videos),
        "  </url>",
      ];
      return rows.join(BREAK);
    })
    .join(BREAK);

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<urlset ${attrs.join(" ")}>`,
    urls,
    "</urlset>",
    "",
  ].join(BREAK);
}
