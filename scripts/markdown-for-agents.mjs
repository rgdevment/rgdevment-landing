import fs from "node:fs";
import path from "node:path";

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr",
]);

const SKIP_TAGS = new Set([
  "script", "style", "svg", "canvas", "noscript", "template", "iframe", "form", "button", "input", "select", "textarea", "nav",
]);

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  middot: "·",
  mdash: "—",
  ndash: "–",
  hellip: "…",
  laquo: "«",
  raquo: "»",
  rarr: "→",
  larr: "←",
  times: "×",
  copy: "©",
  reg: "®",
  trade: "™",
};

export function decodeHtmlEntities(input) {
  return String(input ?? "").replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (match, hex, dec, named) => {
    if (hex) return String.fromCodePoint(parseInt(hex, 16));
    if (dec) return String.fromCodePoint(parseInt(dec, 10));
    const value = NAMED_ENTITIES[named.toLowerCase()];
    return value !== undefined ? value : match;
  });
}

function parseAttributes(raw) {
  const attrs = {};
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of raw.matchAll(re)) {
    const name = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[name] = decodeHtmlEntities(val);
  }
  return attrs;
}

function stripRawElements(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, "")
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, "")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, "");
}

function parseHtmlFragment(html) {
  const cleaned = stripRawElements(html);
  const root = { type: "root", children: [] };
  const stack = [root];
  const tokenRe = /<!--[\s\S]*?-->|<\/([a-zA-Z][a-zA-Z0-9:-]*)\s*>|<([a-zA-Z][a-zA-Z0-9:-]*)(\s+(?:[^>"']|"[^"]*"|'[^']*')*)?\s*(\/?)>/g;
  let lastIndex = 0;

  for (const match of cleaned.matchAll(tokenRe)) {
    const idx = match.index;
    if (idx > lastIndex) {
      stack[stack.length - 1].children.push({ type: "text", value: decodeHtmlEntities(cleaned.slice(lastIndex, idx)) });
    }
    lastIndex = idx + match[0].length;

    if (match[0].startsWith("<!--")) continue;

    if (match[1]) {
      const closing = match[1].toLowerCase();
      for (let i = stack.length - 1; i > 0; i--) {
        if (stack[i].tag === closing) {
          stack.length = i;
          break;
        }
      }
      continue;
    }

    const tag = match[2].toLowerCase();
    const attrs = parseAttributes(match[3] ?? "");
    const selfClosing = Boolean(match[4]) || VOID_TAGS.has(tag);
    const node = { type: "element", tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
  }

  if (lastIndex < cleaned.length) {
    stack[stack.length - 1].children.push({ type: "text", value: decodeHtmlEntities(cleaned.slice(lastIndex)) });
  }
  return root;
}

function findElement(node, predicate) {
  if (node.type === "element" && predicate(node)) return node;
  for (const child of node.children ?? []) {
    const found = findElement(child, predicate);
    if (found) return found;
  }
  return null;
}

function hasClass(node, token) {
  return (node.attrs?.class ?? "").split(/\s+/).includes(token);
}

function shouldSkip(node) {
  if (node.type !== "element") return false;
  if (SKIP_TAGS.has(node.tag)) return true;
  if (node.attrs["aria-hidden"] === "true" || "hidden" in node.attrs || "data-nosnippet" in node.attrs) return true;
  if (hasClass(node, "heading-anchor")) return true;
  if (node.tag === "aside" && !hasClass(node, "callout")) return true;
  return false;
}

function isMultiLineCode(node) {
  if (node.type !== "element" || node.tag !== "code") return false;
  const spans = (node.children ?? []).filter((c) => c.type === "element" && c.tag === "span" && !shouldSkip(c));
  return spans.length >= 2 && (hasClass(node, "grid") || hasClass(node, "flex-col") || hasClass(node, "block"));
}

function renderMultiLineCode(codeNode) {
  const lines = (codeNode.children ?? [])
    .filter((c) => c.type === "element" && !shouldSkip(c))
    .map((c) => rawText(c).replace(/\s+/g, " ").trim())
    .filter(Boolean);
  if (!lines.length) return "";
  const body = lines.join("\n");
  const fence = body.includes("```") ? "~~~~" : "```";
  return `${fence}\n${body}\n${fence}`;
}

function resolveUrl(raw, baseUrl) {
  const trimmed = (raw ?? "").trim();
  if (!trimmed || trimmed.startsWith("#") || /^(?:javascript|data):/i.test(trimmed)) return "";
  try {
    return new URL(trimmed, baseUrl).toString();
  } catch {
    return trimmed;
  }
}

function rawText(node) {
  if (node.type === "text") return node.value;
  if (shouldSkip(node)) return "";
  if (node.tag === "br") return "\n";
  return (node.children ?? []).map(rawText).join("");
}

function inlineText(node, ctx) {
  if (node.type === "text") return node.value.replace(/\s+/g, " ");
  if (shouldSkip(node)) return "";
  if (node.tag === "br") return "\n";
  if (node.tag === "code") {
    const code = rawText(node).replace(/\s+/g, " ").trim();
    if (!code) return "";
    const fence = code.includes("`") ? "``" : "`";
    return `${fence}${code.startsWith("`") || code.endsWith("`") ? ` ${code} ` : code}${fence}`;
  }
  if (node.tag === "strong" || node.tag === "b") {
    const raw = renderInlineChildren(node, ctx);
    const lead = raw.match(/^\s+/)?.[0] ?? "";
    const trail = raw.match(/\s+$/)?.[0] ?? "";
    const inner = raw.trim();
    return inner ? `${lead}**${inner}**${trail}` : "";
  }
  if (node.tag === "em" || node.tag === "i") {
    const raw = renderInlineChildren(node, ctx);
    const lead = raw.match(/^\s+/)?.[0] ?? "";
    const trail = raw.match(/\s+$/)?.[0] ?? "";
    const inner = raw.trim();
    return inner ? `${lead}*${inner}*${trail}` : "";
  }
  if (node.tag === "a") {
    const label = renderInlineChildren(node, ctx).replace(/\s+/g, " ").trim();
    const href = resolveUrl(node.attrs.href, ctx.baseUrl);
    if (!label) return "";
    return href ? `[${label}](${href})` : label;
  }
  if (node.tag === "img") {
    const alt = (node.attrs.alt ?? "").trim();
    const src = resolveUrl(node.attrs.src, ctx.baseUrl);
    return alt && src ? `![${alt}](${src})` : "";
  }
  return renderInlineChildren(node, ctx);
}

function needsSpaceBetween(prev, next) {
  if (!prev || !next) return false;
  if (/[\s([{"'«/]$/.test(prev)) return false;
  if (/^[\s.,;:!?)\]}"'»/]/.test(next)) return false;
  return true;
}

function joinInlineParts(parts) {
  let out = "";
  for (const part of parts) {
    if (!part) continue;
    if (needsSpaceBetween(out, part)) out += " ";
    out += part;
  }
  return out;
}

function renderInlineChildren(node, ctx) {
  const parts = [];
  let prevWasElement = false;
  for (const child of node.children ?? []) {
    const rendered = inlineText(child, ctx);
    if (!rendered) continue;
    const isElement = child.type === "element";
    if (parts.length && (isElement || prevWasElement) && needsSpaceBetween(parts[parts.length - 1], rendered)) {
      parts.push(" ", rendered);
    } else {
      parts.push(rendered);
    }
    prevWasElement = isElement;
  }
  return parts.join("");
}

function renderTable(tableNode, ctx) {
  const rows = [];
  const collect = (node) => {
    if (node.type !== "element" || shouldSkip(node)) return;
    if (node.tag === "tr") {
      const cells = (node.children ?? [])
        .filter((c) => c.type === "element" && (c.tag === "th" || c.tag === "td"))
        .map((c) => renderInlineChildren(c, ctx).replace(/\s+/g, " ").replace(/\|/g, "\\|").trim());
      if (cells.length) rows.push(cells);
      return;
    }
    for (const child of node.children ?? []) collect(child);
  };
  collect(tableNode);
  if (!rows.length) return "";
  const cols = Math.max(...rows.map((r) => r.length));
  const pad = (row) => Array.from({ length: cols }, (_, i) => row[i] ?? "");
  const head = pad(rows[0]);
  const sep = Array.from({ length: cols }, () => "---");
  const body = rows.slice(1).map(pad);
  return [head, sep, ...body].map((r) => `| ${r.join(" | ")} |`).join("\n");
}

function containsStructuredBlock(node) {
  if (node.type !== "element" || shouldSkip(node)) return false;
  if (node.tag === "pre" || node.tag === "table" || node.tag === "blockquote" || isMultiLineCode(node)) return true;
  return (node.children ?? []).some(containsStructuredBlock);
}

function renderList(listNode, ctx, depth) {
  const ordered = listNode.tag === "ol";
  const indent = "  ".repeat(depth);
  const contIndent = "  ".repeat(depth + 1);
  let index = 1;
  const lines = [];
  for (const child of listNode.children ?? []) {
    if (child.type !== "element" || child.tag !== "li" || shouldSkip(child)) continue;
    const prefix = ordered ? `${index++}. ` : "- ";
    const nested = [];
    const inlineParts = [];
    let hasItemLine = false;
    const flushItemInline = () => {
      const text = joinInlineParts(inlineParts.map((part) => part.trim()).filter(Boolean))
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\s+/g, " ")
        .trim();
      inlineParts.length = 0;
      if (!text) return;
      if (!hasItemLine) {
        lines.push(`${indent}${prefix}${text}`);
        hasItemLine = true;
      } else {
        lines.push(`${contIndent}${text}`);
      }
    };
    for (const part of child.children ?? []) {
      if (part.type === "element" && (part.tag === "ul" || part.tag === "ol")) {
        flushItemInline();
        nested.push(renderList(part, ctx, depth + 1));
      } else if (part.type === "element" && containsStructuredBlock(part)) {
        flushItemInline();
        const block = renderBlock(part, ctx);
        if (block) {
          if (!hasItemLine) {
            lines.push(`${indent}${prefix}`);
            hasItemLine = true;
          }
          nested.push(
            block
              .split("\n")
              .map((line) => (line ? `${contIndent}${line}` : ""))
              .join("\n"),
          );
        }
      } else {
        inlineParts.push(inlineText(part, ctx));
      }
    }
    flushItemInline();
    for (const sub of nested) if (sub) lines.push(sub);
  }
  return lines.join("\n");
}

function renderCodeBlock(preNode) {
  const codeNode = findElement(preNode, (n) => n.tag === "code");
  const langMatch = (preNode.attrs["data-language"] ?? codeNode?.attrs?.class ?? "").match(/(?:language-)?([a-z0-9_+-]+)/i);
  const lang = langMatch?.[1] && langMatch[1] !== "plaintext" ? langMatch[1] : "";
  const code = rawText(codeNode ?? preNode).replace(/\r\n?/g, "\n").replace(/^\n+|\n+$/g, "");
  if (!code) return "";
  const fence = code.includes("```") ? "~~~~" : "```";
  return `${fence}${lang}\n${code}\n${fence}`;
}

function renderBlock(node, ctx) {
  if (node.type === "text") {
    const clean = node.value.replace(/\s+/g, " ").trim();
    return clean;
  }
  if (shouldSkip(node)) return "";

  const { tag } = node;
  if (/^h[1-6]$/.test(tag)) {
    const level = Number(tag[1]);
    const text = renderInlineChildren(node, ctx).replace(/\s+/g, " ").trim();
    return text ? `${"#".repeat(level)} ${text}` : "";
  }
  if (tag === "p") {
    return renderInlineChildren(node, ctx).replace(/[ \t]+/g, " ").replace(/\n[ \t]+/g, "\n").trim();
  }
  if (tag === "pre") return renderCodeBlock(node);
  if (isMultiLineCode(node)) return renderMultiLineCode(node);
  if (tag === "ul" || tag === "ol") return renderList(node, ctx, 0);
  if (tag === "table") return renderTable(node, ctx);
  if (tag === "hr") return "---";
  if (tag === "blockquote" || (tag === "aside" && hasClass(node, "callout"))) {
    const inner = renderBlocks(node.children, ctx);
    return inner ? inner.split("\n").map((line) => (line ? `> ${line}` : ">")).join("\n") : "";
  }
  if (tag === "dl") {
    const items = [];
    let term = "";
    const collect = (parent) => {
      for (const child of parent.children ?? []) {
        if (child.type !== "element" || shouldSkip(child)) continue;
        if (child.tag === "dt") {
          term = renderInlineChildren(child, ctx).replace(/\s+/g, " ").trim();
        } else if (child.tag === "dd") {
          const def = renderInlineChildren(child, ctx).replace(/\s+/g, " ").trim();
          if (term && def) {
            const sep = /[?!.:]$/.test(term) ? "" : ":";
            items.push(`- **${term}${sep}** ${def}`);
          } else if (def) items.push(`- ${def}`);
          term = "";
        } else {
          collect(child);
        }
      }
    };
    collect(node);
    return items.join("\n");
  }
  if (tag === "details") {
    const parts = [];
    for (const child of node.children ?? []) {
      if (child.type === "element" && child.tag === "summary") {
        const heading = renderInlineChildren(child, ctx).replace(/\s+/g, " ").trim();
        if (heading) parts.push(`### ${heading}`);
      } else {
        const chunk = renderBlock(child, ctx);
        if (chunk) parts.push(chunk);
      }
    }
    return parts.join("\n\n");
  }
  if (tag === "figure") {
    const parts = [];
    for (const child of node.children ?? []) {
      if (child.type !== "element" || shouldSkip(child)) continue;
      if (child.tag === "figcaption") {
        const text = renderInlineChildren(child, ctx).replace(/\s+/g, " ").trim();
        if (text) parts.push(`*${text}*`);
      } else {
        const rendered = renderBlock(child, ctx);
        if (rendered) parts.push(rendered);
      }
    }
    return parts.join("\n\n");
  }
  if (tag === "img") return inlineText(node, ctx);

  return renderBlocks(node.children, ctx);
}

function renderBlocks(children, ctx) {
  const blocks = [];
  let inlineBuf = [];

  const flushInline = () => {
    if (!inlineBuf.length) return;
    const text = joinInlineParts(inlineBuf.map((part) => part.trim()).filter(Boolean))
      .replace(/[ \t]+/g, " ")
      .replace(/\n[ \t]+/g, "\n")
      .trim();
    if (text) blocks.push(text);
    inlineBuf = [];
  };

  const BLOCK_TAGS = new Set([
    "address", "article", "aside", "blockquote", "details", "div", "dl", "fieldset", "figcaption", "figure",
    "footer", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hr", "li", "main", "ol", "p", "pre", "section", "table", "ul",
  ]);

  for (const child of children ?? []) {
    if (child.type === "element" && shouldSkip(child)) continue;
    if (child.type === "element" && (BLOCK_TAGS.has(child.tag) || isMultiLineCode(child))) {
      flushInline();
      const rendered = renderBlock(child, ctx);
      if (rendered) blocks.push(rendered);
    } else {
      inlineBuf.push(inlineText(child, ctx));
    }
  }
  flushInline();
  return blocks.join("\n\n");
}

function metaContent(html, name) {
  const re = new RegExp(`<meta\\b[^>]*\\bname="${name}"[^>]*\\bcontent="([^"]*)"|<meta\\b[^>]*\\bcontent="([^"]*)"[^>]*\\bname="${name}"`, "i");
  const match = html.match(re);
  return match ? decodeHtmlEntities(match[1] ?? match[2] ?? "").trim() : "";
}

export function htmlToMarkdown(html, { domain }) {
  const robots = metaContent(html, "robots").toLowerCase();
  if (robots.includes("noindex")) return null;

  const title = decodeHtmlEntities(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const description = metaContent(html, "description");
  const canonical = decodeHtmlEntities(
    html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"|<link\b[^>]*\bhref="([^"]+)"[^>]*\brel="canonical"/i)?.[1] ??
      html.match(/<link\b[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"|<link\b[^>]*\bhref="([^"]+)"[^>]*\brel="canonical"/i)?.[2] ??
      "",
  ).trim();
  const lang = (html.match(/<html\b[^>]*\blang="([^"]+)"/i)?.[1] ?? "en").trim();

  const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!mainMatch) return null;

  const tree = parseHtmlFragment(mainMatch[1]);
  const contentRoot = findElement(tree, (n) => "data-pagefind-body" in (n.attrs ?? {})) ?? tree;
  const baseUrl = canonical || `${domain.replace(/\/$/, "")}/`;
  const body = renderBlocks(contentRoot.children, { baseUrl })
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!body) return null;

  const frontMatter = [
    "---",
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `url: ${JSON.stringify(baseUrl)}`,
    `lang: ${JSON.stringify(lang)}`,
    "---",
  ].join("\n");

  return `${frontMatter}\n\n${body}\n`;
}

export function writeMarkdownPages(distDir, domain) {
  let count = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "_astro" || entry.name === "pagefind") continue;
        walk(full);
        continue;
      }
      if (entry.name !== "index.html") continue;
      const html = fs.readFileSync(full, "utf8");
      const md = htmlToMarkdown(html, { domain });
      if (!md) continue;
      fs.writeFileSync(path.join(dir, "index.md"), md, "utf8");
      count++;
    }
  };
  walk(distDir);
  return count;
}

export function buildRoutesJson() {
  return {
    version: 1,
    include: ["/*"],
    exclude: [
      "/_astro/*",
      "/pagefind/*",
      "/og/*",
      "/icons/*",
      "/docs-assets/*",
      "/.well-known/*",
      "/copanda-*",
      "/tabear-*",
      "/tisty-*",
      "/avatar-*",
      "/rgdevment*",
      "/alternativeto-*",
      "/social*",
      "/icon-*",
      "/favicon*",
      "/apple-touch-icon.png",
      "/site.webmanifest",
      "/robots.txt",
      "/sitemap.xml",
      "/llms*",
      "/es/llms.txt",
      "/changelog.xml",
      "/news.xml",
      "/es/noticias.xml",
    ],
  };
}
