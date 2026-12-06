import sharp from "sharp";
import { escapeXml } from "./sitemap-xml.mjs";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const SAFE_HEX = /^#[0-9a-fA-F]{3,8}$/;
const FONT_STACK = "Inter, 'Segoe UI', 'DejaVu Sans', 'Liberation Sans', sans-serif";
const ICON_SIZE = 56;
const iconCache = new Map();

export function wrapLines(text, maxChars, maxLines) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!clean || maxChars <= 0 || maxLines <= 0) return [];

  const words = clean.split(" ");
  const lines = [];
  let current = "";
  let overflow = false;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    if (!current) {
      if (word.length <= maxChars) {
        current = word;
      } else if (lines.length + 1 < maxLines) {
        lines.push(word.slice(0, maxChars));
        words.splice(i + 1, 0, word.slice(maxChars));
      } else {
        current = word.slice(0, Math.max(1, maxChars - 1));
        overflow = true;
        break;
      }
      continue;
    }

    const candidate = `${current} ${word}`;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else if (lines.length + 1 < maxLines) {
      lines.push(current);
      current = "";
      i--;
    } else {
      overflow = true;
      break;
    }
  }

  if (current) lines.push(current);

  if (overflow && lines.length) {
    const last = lines.at(-1).replace(/[.,;:!?—–-]+$/, "").trimEnd();
    const trimmed = last.length >= maxChars ? last.slice(0, Math.max(1, maxChars - 1)).trimEnd() : last;
    lines[lines.length - 1] = `${trimmed}…`;
  }

  return lines.slice(0, maxLines);
}

export function buildOgSvg({ eyebrow, title, subtitle = "", domain, footerNote = "", accent = "#f97c3d", hasIcon = false }) {
  const color = SAFE_HEX.test(accent) ? accent : "#f97c3d";
  const cleanTitle = String(title ?? "").replace(/\s+/g, " ").trim();
  const titleCfg =
    cleanTitle.length <= 36
      ? { size: 58, lineHeight: 68, maxChars: 28, maxLines: 2 }
      : cleanTitle.length <= 68
        ? { size: 50, lineHeight: 60, maxChars: 34, maxLines: 3 }
        : { size: 44, lineHeight: 54, maxChars: 39, maxLines: 3 };

  const titleLines = wrapLines(cleanTitle, titleCfg.maxChars, titleCfg.maxLines);
  const subMaxLines = titleLines.length >= 3 ? 2 : 3;
  const subLines = wrapLines(subtitle, 66, subMaxLines);

  const titleStartY = titleLines.length <= 2 ? 220 : 196;
  const subStartY = titleStartY + titleLines.length * titleCfg.lineHeight + 24;
  const eyebrowX = hasIcon ? 148 : 72;

  const titleTspans = titleLines
    .map((line, idx) => `<text x="72" y="${titleStartY + idx * titleCfg.lineHeight}" fill="#f6f3ee" font-family="${FONT_STACK}" font-size="${titleCfg.size}" font-weight="700" letter-spacing="-1">${escapeXml(line)}</text>`)
    .join("\n  ");

  const subTspans = subLines
    .map((line, idx) => `<text x="72" y="${subStartY + idx * 36}" fill="#b8b1a7" font-family="${FONT_STACK}" font-size="25" font-weight="400">${escapeXml(line)}</text>`)
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
  <defs>
    <radialGradient id="glow" cx="86%" cy="14%" r="58%">
      <stop offset="0%" stop-color="${color}" stop-opacity="0.28"/>
      <stop offset="60%" stop-color="${color}" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="#f6f3ee" fill-opacity="0.045"/>
    </pattern>
  </defs>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="#12110f"/>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#dots)"/>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#glow)"/>
  <rect x="24" y="24" width="${OG_WIDTH - 48}" height="${OG_HEIGHT - 48}" rx="28" fill="none" stroke="#2e2b27" stroke-width="1.5"/>
  <rect x="72" y="24" width="120" height="4" rx="2" fill="${color}"/>
  <text x="${eyebrowX}" y="99" fill="${color}" font-family="${FONT_STACK}" font-size="20" font-weight="700" letter-spacing="2.2">${escapeXml(String(eyebrow ?? "").toUpperCase())}</text>
  ${titleTspans}
  ${subTspans}
  <line x1="72" y1="516" x2="${OG_WIDTH - 72}" y2="516" stroke="#2e2b27" stroke-width="1.5"/>
  <circle cx="80" cy="557" r="6" fill="${color}"/>
  <text x="100" y="565" fill="#f6f3ee" font-family="${FONT_STACK}" font-size="24" font-weight="600">${escapeXml(domain)}</text>
  ${footerNote ? `<text x="${OG_WIDTH - 72}" y="564" text-anchor="end" fill="#989187" font-family="${FONT_STACK}" font-size="20" font-weight="500">${escapeXml(footerNote)}</text>` : ""}
</svg>`;
}

function roundedIcon(iconPath) {
  let pending = iconCache.get(iconPath);
  if (!pending) {
    const mask = Buffer.from(
      `<svg width="${ICON_SIZE}" height="${ICON_SIZE}" viewBox="0 0 ${ICON_SIZE} ${ICON_SIZE}" xmlns="http://www.w3.org/2000/svg"><rect width="${ICON_SIZE}" height="${ICON_SIZE}" rx="14" ry="14" fill="#fff"/></svg>`,
    );
    pending = sharp(iconPath)
      .resize(ICON_SIZE, ICON_SIZE, { fit: "cover" })
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toBuffer()
      .catch((error) => {
        iconCache.delete(iconPath);
        throw error;
      });
    iconCache.set(iconPath, pending);
  }
  return pending;
}

export async function renderOgCardPng({ iconPath = "", ...options }) {
  const hasIcon = Boolean(iconPath);
  const svg = buildOgSvg({ ...options, hasIcon });
  let pipeline = sharp(Buffer.from(svg)).resize(OG_WIDTH, OG_HEIGHT);
  if (iconPath) {
    const icon = await roundedIcon(iconPath);
    pipeline = pipeline.composite([{ input: icon, left: 72, top: 64 }]);
  }
  return pipeline.png({ compressionLevel: 9 }).toBuffer();
}
