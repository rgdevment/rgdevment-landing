const OWN_HTTP_RE = /http:\/\/((?:www\.)?(?:tisty|tabear|copanda)\.app|rgment\.dev)/gi;

const HTML_TAG_NAMES =
  "div|p|span|br|hr|em|i|strong|b|a|img|figure|figcaption|details|summary|table|thead|tbody|tr|th|td|ul|ol|li|h[1-6]|section|article|aside|header|footer|nav|main|blockquote|pre|code|small|sup|sub|mark|kbd|center|picture|source|video|audio";

const RAW_HTML_TAG_RE = new RegExp(`</?(?:${HTML_TAG_NAMES})(?:\\s+[^>]*)?/?>`, "gi");
const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;
const HTML_ANCHOR_RE = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
const HTML_EM_RE = /<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi;
const HTML_STRONG_RE = /<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi;
const HTML_BR_RE = /<br\s*\/?>/gi;
const HTML_BLOCK_BREAK_RE = /<\/(?:p|div|li|tr|h[1-6]|blockquote|section|article|aside)>/gi;
const HTML_LI_OPEN_RE = /<li\b[^>]*>/gi;
const LOCAL_IMAGE_LINE_RE = /^[ \t]*!\[[^\]]*\]\(\.\/[^)\r\n]+\)[ \t]*$/gm;
const LOCAL_IMAGE_INLINE_RE = /!\[[^\]]*\]\(\.\/[^)\r\n]+\)/g;
const RELATIVE_LINK_RE = /(?<!!\[[^\]]*)\]\((\/[^)\s]*)(?=[\s)])/g;
const RELATIVE_IMAGE_RE = /(!\[[^\]]*\]\()(\/[^)\s]*)(?=[\s)])/g;

export function normalizeOwnHttps(text) {
  return String(text ?? "").replace(OWN_HTTP_RE, "https://$1");
}

function splitFencedCode(input) {
  const lines = input.split("\n");
  const segments = [];
  let buffer = [];
  let fenceChar = null;
  let fenceLen = 0;

  const flush = (fenced) => {
    if (!buffer.length) return;
    segments.push({ fenced, text: buffer.join("\n") });
    buffer = [];
  };

  for (const line of lines) {
    if (!fenceChar) {
      const open = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
      if (open && !(open[1][0] === "`" && open[2].includes("`"))) {
        flush(false);
        fenceChar = open[1][0];
        fenceLen = open[1].length;
        buffer.push(line);
        continue;
      }
      buffer.push(line);
    } else {
      buffer.push(line);
      const close = line.match(/^ {0,3}(`{3,}|~{3,})[ \t]*$/);
      if (close && close[1][0] === fenceChar && close[1].length >= fenceLen) {
        flush(true);
        fenceChar = null;
        fenceLen = 0;
      }
    }
  }
  flush(Boolean(fenceChar));
  return segments;
}

function maskInlineCode(text, stash) {
  let out = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] !== "`") {
      out += text[i];
      i++;
      continue;
    }
    let len = 0;
    while (i + len < text.length && text[i + len] === "`") len++;

    let search = i + len;
    let found = -1;
    while (search < text.length) {
      const next = text.indexOf("`", search);
      if (next === -1) break;
      if (text.slice(i + len, next).includes("\n\n")) break;
      let run = 0;
      while (next + run < text.length && text[next + run] === "`") run++;
      if (run === len) {
        found = next;
        break;
      }
      search = next + run;
    }

    if (found !== -1) {
      out += stash(text.slice(i, found + len));
      i = found + len;
    } else {
      out += text.slice(i, i + len);
      i += len;
    }
  }
  return out;
}

function transformOutsideCode(input, transform) {
  const raw = String(input ?? "").replace(/\r\n?/g, "\n");
  return splitFencedCode(raw)
    .map((segment) => {
      if (segment.fenced) return segment.text;
      const saved = [];
      const stash = (match) => {
        const key = `\u0000CODE_${saved.length}\u0000`;
        saved.push(match);
        return key;
      };
      const masked = maskInlineCode(segment.text, stash);
      const changed = transform(masked);
      return changed.replace(/\u0000CODE_(\d+)\u0000/g, (_, idx) => saved[Number(idx)]);
    })
    .join("\n");
}

function stripAllCode(input) {
  const raw = String(input ?? "").replace(/\r\n?/g, "\n");
  return splitFencedCode(raw)
    .filter((segment) => !segment.fenced)
    .map((segment) => maskInlineCode(segment.text, () => ""))
    .join("\n");
}

export function absolutizeMarkdownLinks(markdown, rewriteUrl, domain) {
  return transformOutsideCode(markdown, (chunk) =>
    chunk
      .replace(RELATIVE_LINK_RE, (_, url) => {
        const to = rewriteUrl(url);
        return `](${to.startsWith("/") ? `${domain}${to}` : to}`;
      })
      .replace(RELATIVE_IMAGE_RE, `$1${domain}$2`),
  );
}

export function cleanMarkdownForLlms(markdown, options = {}) {
  const { stripLocalImages = false } = options;

  const cleaned = transformOutsideCode(markdown, (chunk) => {
    let out = normalizeOwnHttps(chunk).replace(HTML_COMMENT_RE, "");

    if (stripLocalImages) {
      out = out.replace(LOCAL_IMAGE_LINE_RE, "").replace(LOCAL_IMAGE_INLINE_RE, "");
    }

    return out
      .replace(HTML_ANCHOR_RE, (_, href, label) => `[${label.trim()}](${href.trim()})`)
      .replace(HTML_STRONG_RE, (_, inner) => `**${inner.trim()}**`)
      .replace(HTML_EM_RE, (_, inner) => `*${inner.trim()}*`)
      .replace(HTML_BR_RE, "\n")
      .replace(HTML_LI_OPEN_RE, "- ")
      .replace(HTML_BLOCK_BREAK_RE, "\n")
      .replace(RAW_HTML_TAG_RE, "");
  });

  return cleaned
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function estimateTokens(text) {
  return Math.ceil(String(text ?? "").length / 4);
}

export function extractUrlsFromLlms(text) {
  const prose = stripAllCode(text);
  const urls = new Set();

  for (const [, url] of prose.matchAll(/\]\((https?:\/\/[^\s)]+|\/[^\s)]*)(?=[\s)])/g)) {
    urls.add(url);
  }
  for (const [, url] of prose.matchAll(/^Source:\s*(https?:\/\/\S+)/gm)) {
    urls.add(url);
  }
  return [...urls];
}

export function findLlmsMarkupIssues(text) {
  const prose = stripAllCode(text);
  const issues = [];

  const htmlTag = prose.match(RAW_HTML_TAG_RE);
  if (htmlTag) issues.push(`raw HTML tag outside code: ${htmlTag[0]}`);

  if (HTML_COMMENT_RE.test(prose)) {
    issues.push("HTML comment outside code");
  }
  HTML_COMMENT_RE.lastIndex = 0;

  const localImg = prose.match(LOCAL_IMAGE_INLINE_RE);
  if (localImg) issues.push(`local relative image: ${localImg[0]}`);

  for (const line of prose.split("\n")) {
    if (/^\s*[-*+]\s+/.test(line)) {
      let withoutLinks = line;
      for (;;) {
        const next = withoutLinks.replace(/!?\[[^[\]]*\]\([^)\r\n]*\)/g, "");
        if (next === withoutLinks) break;
        withoutLinks = next;
      }
      const bareUrl = withoutLinks.match(/https?:\/\/\S+/i);
      if (bareUrl) {
        issues.push(`bare URL in list item: ${bareUrl[0]}`);
      }
    }
    if (!/\]\((?:https?:\/\/|\/)/.test(line)) continue;
    let depth = 0;
    for (const ch of line) {
      if (ch === "(") depth++;
      else if (ch === ")") {
        depth--;
        if (depth < 0) {
          issues.push(`unbalanced closing parenthesis in link line: ${line.trim().slice(0, 100)}`);
          break;
        }
      }
    }
  }

  return issues;
}
