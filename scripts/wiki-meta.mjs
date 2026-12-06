const QUESTIONS = { en: "Answers to: ", es: "Respuestas a: " };
const CONNECTOR = /^(But|And|So|That|Also|Pero|Y|Así|Eso|También)(?!\p{L})/u;
const PREPOSITION = { en: "in", es: "en" };
const COVERS = { en: "Covers", es: "Incluye" };
const MIN_LENGTH = 85;
const MAX_LENGTH = 158;

const punctuate = (text) => (/[.!?]$/.test(text) ? text : `${text}.`);

export function plainText(text) {
  return String(text ?? "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function clip(text, max = MAX_LENGTH) {
  const clean = String(text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  // Inspect one character past `max` so a period inside a version/domain (e.g. "v1.49") is not misread as a sentence end.
  const sentence = clean.slice(0, max + 1).match(/^.{85,}[.!?](?=\s)/)?.[0];
  if (sentence) return sentence;
  const cut = clean
    .slice(0, max - 1)
    .replace(/\s\S*$/, "")
    .replace(/[\s,;:\-–—]+$/, "");
  return `${cut}…`;
}

function stripCodeFences(body) {
  return body.replace(/^```[\s\S]*?^```[ \t]*$/gm, "");
}

function extractParagraphs(chunk) {
  return chunk
    .split(/\n\s*\n/)
    .map((one) => one.trim())
    .filter((one) => one && !/^([#>|`<!\-\d]|\* )/.test(one))
    .map(plainText)
    .filter((one) => one.length > 0);
}

function extractH2(body) {
  return [...body.matchAll(/^##\s+(.+?)\s*$/gm)].map((match) => plainText(match[1])).filter(Boolean);
}

function contextHeader(locale, context) {
  const { title, product } = context;
  if (!title) return product ? `${product}: ` : "";
  if (product && !title.toLowerCase().includes(product.toLowerCase())) {
    return `${title} ${PREPOSITION[locale] ?? "in"} ${product}: `;
  }
  return `${title}: `;
}

function addContextPrefix(text, locale, context) {
  const { title, product } = context;
  if (!text || !title) return text;
  const lowerText = text.toLowerCase();
  const lowerTitle = title.toLowerCase();
  const hasTitle = lowerText.includes(lowerTitle);
  const hasProduct = !product || lowerText.includes(product.toLowerCase()) || lowerTitle.includes(product.toLowerCase());
  if (hasTitle && hasProduct) return text;
  if (hasTitle) return product ? `${product} — ${text}` : text;
  const prefix = hasProduct ? `${title}: ` : `${title} ${PREPOSITION[locale] ?? "in"} ${product}: `;
  return `${prefix}${text}`;
}

function joinHeadings(lead, headings) {
  const picked = [];
  for (const heading of headings) {
    const candidate = punctuate(`${lead}${[...picked, heading].join(", ")}`);
    if (candidate.length > MAX_LENGTH) break;
    picked.push(heading);
  }
  return picked;
}

function appendHeadings(base, headings, locale, context = {}) {
  if (!headings.length) return base;
  const cleanBase = base.replace(/[\s.:!?…]+$/, "");
  const lead = cleanBase ? `${cleanBase}. ${COVERS[locale] ?? "Covers"}: ` : contextHeader(locale, context);
  const picked = joinHeadings(lead, headings);
  return picked.length > 0 ? punctuate(`${lead}${picked.join(", ")}`) : base;
}

const BOLD_LINE = /^\*\*((?:(?!\*\*).)+)\*\*$/;
const HEADING_LINE = /^(#{1,6})\s+(.+?)\s*$/;
const HORIZONTAL_RULE = /^(?:[-*_]\s*){3,}$/;

function cleanInline(text) {
  const codeSpans = [];
  const masked = String(text ?? "").replace(/`([^`\n]+)`/g, (_, code) => {
    const token = `\u0000${codeSpans.length}\u0000`;
    codeSpans.push(code);
    return token;
  });
  const stripped = masked
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*((?:(?!\*\*).)+)\*\*/g, "$1")
    .replace(/(^|[^\p{L}\p{N}_])__((?:(?!__).)+)__(?=[^\p{L}\p{N}_]|$)/gu, "$1$2")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/(^|[^\p{L}\p{N}_])_([^_\n]+)_(?=[^\p{L}\p{N}_]|$)/gu, "$1$2");
  return stripped
    .replace(/\u0000(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)])
    .replace(/\s+/g, " ")
    .trim();
}

function cleanAnswerText(entries) {
  return entries
    .map((entry) =>
      entry.code
        ? entry.text.replace(/\s+/g, " ").trim()
        : cleanInline(entry.text.replace(/^>\s?/, "").replace(/^\s*[-*+]\s+/, "")),
    )
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractFaq(body) {
  const lines = String(body ?? "").replace(/\r\n/g, "\n").split("\n");
  const items = [];
  let current = null;
  let inFence = false;

  const flush = () => {
    if (!current) return;
    const a = cleanAnswerText(current.lines);
    if (current.q && a) items.push({ q: current.q, a });
    current = null;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (/^```/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      if (current && trimmed) current.lines.push({ code: true, text: trimmed });
      continue;
    }

    const heading = trimmed.match(HEADING_LINE);
    if (heading) {
      flush();
      const depth = heading[1].length;
      const text = cleanInline(heading[2]);
      if ((depth === 2 || depth === 3) && text.endsWith("?")) {
        current = { q: text, lines: [] };
      }
      continue;
    }

    const bold = trimmed.match(BOLD_LINE);
    if (bold) {
      flush();
      const text = cleanInline(bold[1]);
      if (text.endsWith("?")) current = { q: text, lines: [] };
      continue;
    }

    if (current && trimmed && !HORIZONTAL_RULE.test(trimmed)) {
      current.lines.push({ code: false, text: trimmed });
    }
  }

  flush();
  return items;
}

export function askedOn(body, locale = "en") {
  const normalized = stripCodeFences(String(body ?? "").replace(/\r\n/g, "\n"));
  const matches = [...normalized.matchAll(/^(?:\*\*([^*\n]+\?)\*\*|#{2,3}\s+([^#\n]+\?))\s*$/gm)];
  const questions = matches.map((one) => plainText(one[1] ?? one[2])).filter(Boolean);
  if (questions.length < 3) return null;
  const lead = QUESTIONS[locale] ?? QUESTIONS.en;
  const picked = [];
  for (const one of questions) {
    if ((lead + [...picked, one].join(" ")).length > MAX_LENGTH) break;
    picked.push(one);
  }
  if (picked.length === 0) return clip(lead + questions[0]);
  const result = lead + picked.join(" ");
  if (result.length < MIN_LENGTH && questions.length > picked.length) {
    return clip(`${result} ${questions[picked.length]}`);
  }
  return result;
}

// Natural-prose subtitle for the visible doc header (<p> below <h1>); stays free of SEO prefixes or heading lists.
export function leadDescription(body, locale = "en") {
  const normalized = stripCodeFences(String(body ?? "").replace(/\r\n/g, "\n"));
  const asked = askedOn(normalized, locale);
  if (asked) return asked;
  const paragraphs = extractParagraphs(normalized);
  const standing = paragraphs.filter((one) => one.length >= 60 && !CONNECTOR.test(one) && !one.endsWith(":"));
  const whole = standing.slice(0, 3).map((one) => clip(one)).find((one) => !one.endsWith("…"));
  return whole ?? clip(standing[0] ?? paragraphs[0] ?? "");
}

export function describe(body, locale = "en", context = {}) {
  const normalized = stripCodeFences(String(body ?? "").replace(/\r\n/g, "\n"));
  const asked = askedOn(normalized, locale);
  if (asked) {
    if (asked.length >= MIN_LENGTH) return asked;
    return clip(addContextPrefix(asked, locale, context));
  }

  const firstH2 = normalized.search(/^##\s+/m);
  const beforeH2 = firstH2 >= 0 ? normalized.slice(0, firstH2) : normalized;
  const firstTable = beforeH2.search(/^\|/m);
  const beforeTable = firstTable >= 0 ? beforeH2.slice(0, firstTable) : beforeH2;
  const intro = extractParagraphs(beforeTable).filter((one) => !CONNECTOR.test(one) && !one.endsWith(":"));
  const headings = extractH2(normalized);
  const allParagraphs = extractParagraphs(normalized);
  const standing = allParagraphs.filter((one) => one.length >= 60 && !CONNECTOR.test(one) && !one.endsWith(":"));

  let result = "";

  if (intro.length > 0) {
    result = intro[0];
    for (let i = 1; i < intro.length && result.length < MIN_LENGTH; i++) {
      result = `${result} ${intro[i]}`;
    }
  } else if (headings.length >= 3 && context.title) {
    const header = contextHeader(locale, context);
    const picked = joinHeadings(header, headings);
    const summary = picked.length >= 2 ? punctuate(`${header}${picked.join(", ")}`) : "";
    if (summary.length >= MIN_LENGTH) return summary;
    result = standing[0] ?? allParagraphs[0] ?? "";
  } else {
    result = standing[0] ?? allParagraphs[0] ?? "";
    if (result.length < MIN_LENGTH && standing.length > 1) {
      result = `${result} ${standing[1]}`;
    }
  }

  result = clip(result);

  if (result.length < MIN_LENGTH) {
    result = clip(addContextPrefix(result, locale, context));
  }

  if (result.length < MIN_LENGTH && headings.length > 0) {
    result = appendHeadings(result, headings, locale, context);
  }

  if (result.length < MIN_LENGTH) {
    const extra = standing.find((one) => !result.includes(one));
    if (extra) result = clip(result ? `${result} ${extra}` : extra);
  }

  return clip(result);
}
