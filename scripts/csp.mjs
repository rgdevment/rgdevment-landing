import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Cloudflare Web Analytics is injected by Pages at the edge, and Turnstile guards the contact form.
export const CSP_HOSTS = {
  script: ['https://challenges.cloudflare.com', 'https://static.cloudflareinsights.com'],
  connect: ['https://cloudflareinsights.com'],
  frame: ['https://challenges.cloudflare.com'],
};

function inlineScriptHashes(dir) {
  const hashes = new Set();
  for (const name of readdirSync(dir, { recursive: true })) {
    if (!String(name).endsWith('.html')) continue;
    const html = readFileSync(join(fileURLToPath(dir), String(name)), 'utf8');
    for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (!body || /\ssrc=/i.test(attributes) || /type="application\/ld\+json"/i.test(attributes)) continue;
      hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
    }
  }
  return [...hashes].sort();
}

export function contentSecurityPolicy(dir) {
  return [
    "default-src 'self'",
    `script-src 'self' ${[...inlineScriptHashes(dir), ...CSP_HOSTS.script].join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' ${CSP_HOSTS.connect.join(' ')}`,
    `frame-src ${CSP_HOSTS.frame.join(' ')}`,
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}
