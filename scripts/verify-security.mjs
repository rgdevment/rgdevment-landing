import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { CSP_HOSTS } from "./csp.mjs";

const ROOT = process.cwd();
const SITES = [
  { name: "rgment", dir: "dist", csp: true },
  { name: "tisty", dir: "dist-tisty" },
  { name: "tabear", dir: "dist-tabear" },
  { name: "copanda", dir: "dist-copanda" },
];
const TEXT = /\.(?:html|js|mjs|css|txt|xml|json|webmanifest|md|svg|map|ts|astro|yml|yaml|jsonc|toml)$|^_(?:headers|redirects)$/i;
const SECRETS = [
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{36,}\b/],
  ["GitHub fine-grained token", /\bgithub_pat_[A-Za-z0-9_]{40,}\b/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["Slack token", /\bxox[baprs]-[A-Za-z0-9-]{10,}/],
  ["Turnstile secret key", /\b0x4AAAAAAA[A-Za-z0-9_-]{25,}\b/],
  ["Stripe live key", /\b[sr]k_live_[A-Za-z0-9]{20,}\b/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
];
const LIVE_VALUES = ["GITHUB_TOKEN", "TURNSTILE_SECRET", "CLOUDFLARE_API_TOKEN", "CLOUDFLARE_PURGE_TOKEN"]
  .map((name) => [name, process.env[name]])
  .filter(([, value]) => value && value.length >= 8 && value !== "invalid");

const failures = [];
const fail = (where, what) => failures.push(`[${where}] ${what}`);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function scanSecrets(where, file, text) {
  for (const [label, pattern] of SECRETS) if (pattern.test(text)) fail(where, `${label} in ${file}`);
  for (const [name, value] of LIVE_VALUES) if (text.includes(value)) fail(where, `the value of ${name} in ${file}`);
}

function headerBlocks(text) {
  const blocks = new Map();
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      current = line.trim();
      if (!blocks.has(current)) blocks.set(current, {});
      continue;
    }
    const at = line.indexOf(":");
    if (current && at > 0) Object.assign(blocks.get(current), { [line.slice(0, at).trim().toLowerCase()]: line.slice(at + 1).trim() });
  }
  return blocks;
}

function checkHeaders(site, all) {
  const headers = all.get("/*") ?? {};
  const expect = (name, ok, said) => {
    if (!(name in headers)) fail(site.name, `_headers /* is missing ${name}`);
    else if (!ok(headers[name])) fail(site.name, `_headers /* ${name} is loosened: "${headers[name]}", expected ${said}`);
  };
  expect("x-content-type-options", (v) => v === "nosniff", "nosniff");
  expect("x-frame-options", (v) => v === "DENY", "DENY");
  expect("referrer-policy", (v) => ["strict-origin-when-cross-origin", "strict-origin", "same-origin", "no-referrer"].includes(v), "strict-origin-when-cross-origin or stricter");
  expect("permissions-policy", (v) => ["camera=()", "microphone=()", "geolocation=()"].every((one) => v.includes(one)), "camera=(), microphone=() and geolocation=() off");
  expect("strict-transport-security", (v) => Number(v.match(/max-age=(\d+)/)?.[1] ?? 0) >= 31536000, "max-age of at least a year");
}

function checkCsp(site, all, htmlFiles) {
  const policy = all.get("/*")?.["content-security-policy"];
  if (!policy) return fail(site.name, "_headers /* has no Content-Security-Policy");
  const directives = new Map(
    policy
      .split(";")
      .map((one) => one.trim().split(/\s+/))
      .filter(([name]) => name)
      .map(([name, ...values]) => [name, values]),
  );
  const exactly = (name, values) => {
    const got = directives.get(name) ?? [];
    if (got.length !== values.length || values.some((one) => !got.includes(one))) fail(site.name, `CSP ${name} is "${got.join(" ")}", expected "${values.join(" ")}"`);
  };
  exactly("default-src", ["'self'"]);
  exactly("object-src", ["'none'"]);
  exactly("base-uri", ["'self'"]);
  exactly("form-action", ["'self'"]);
  exactly("frame-ancestors", ["'none'"]);
  exactly("frame-src", CSP_HOSTS.frame);

  const script = directives.get("script-src") ?? [];
  const allowedHosts = new Set(CSP_HOSTS.script);
  for (const value of script) {
    if (value === "'self'" || /^'sha256-[A-Za-z0-9+/=]+'$/.test(value) || allowedHosts.has(value)) continue;
    fail(site.name, `CSP script-src allows ${value}, beyond its own files, hashed inline scripts, Turnstile and Web Analytics`);
  }
  for (const value of directives.get("connect-src") ?? []) {
    if (value !== "'self'" && !CSP_HOSTS.connect.includes(value)) fail(site.name, `CSP connect-src allows ${value}`);
  }

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, "utf8");
    const route = path.relative(path.join(ROOT, site.dir), file).replace(/\\/g, "/");
    for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      const src = attributes.match(/\ssrc="([^"]+)"/)?.[1];
      if (src) {
        if (/^https?:/i.test(src) && !allowedHosts.has(new URL(src).origin)) fail(site.name, `${route}: script from ${new URL(src).origin} is blocked by the CSP`);
        continue;
      }
      if (!body || /type="application\/ld\+json"/i.test(attributes)) continue;
      const hash = `'sha256-${createHash("sha256").update(body).digest("base64")}'`;
      if (!script.includes(hash)) fail(site.name, `${route}: an inline script is not in the CSP (${hash})`);
    }
    for (const [, src] of html.matchAll(/<iframe\b[^>]*\ssrc="([^"]+)"/gi)) {
      if (/^https?:/i.test(src) && !CSP_HOSTS.frame.includes(new URL(src).origin)) fail(site.name, `${route}: iframe from ${new URL(src).origin} is blocked by the CSP`);
    }
  }
}

for (const site of SITES) {
  const dir = path.join(ROOT, site.dir);
  if (!fs.existsSync(dir)) {
    fail(site.name, `missing build directory ${site.dir}`);
    continue;
  }
  const files = walk(dir);
  for (const file of files) {
    if (TEXT.test(path.basename(file))) scanSecrets(site.name, path.relative(ROOT, file), fs.readFileSync(file, "utf8"));
  }
  const headersFile = path.join(dir, "_headers");
  if (!fs.existsSync(headersFile)) {
    fail(site.name, "missing _headers");
    continue;
  }
  const blocks = headerBlocks(fs.readFileSync(headersFile, "utf8"));
  checkHeaders(site, blocks);
  if (site.csp) checkCsp(site, blocks, files.filter((file) => file.endsWith(".html")));
}

const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" }).split("\0").filter(Boolean);
for (const file of tracked) {
  if (!TEXT.test(path.basename(file)) || file === "package-lock.json" || !fs.existsSync(path.join(ROOT, file))) continue;
  const text = fs.readFileSync(path.join(ROOT, file), "utf8");
  scanSecrets("repo", file, text);
  if (/^(?:functions|workers)\//.test(file) && !file.endsWith(".md") && /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/.test(text)) {
    fail("repo", `${file} has an email address written in it; the contact form reads them from secrets`);
  }
  if (/^workers\/.*wrangler\.jsonc?$/.test(file) && /destination_address|allowed_destination_addresses/.test(text)) {
    fail("repo", `${file} pins a recipient address; it belongs in the CONTACT_TO secret`);
  }
}

if (failures.length) {
  console.error(`Security verification FAILED (${failures.length} issues):`);
  for (const one of failures) console.error(`  - ${one}`);
  process.exit(1);
}
console.log(`Security verification PASSED (${SITES.map((one) => one.name).join(", ")}, ${tracked.length} tracked files, ${LIVE_VALUES.length} live secret values checked)`);
