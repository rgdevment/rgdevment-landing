const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const EMAIL = /^[^\s@<>"]+@[^\s@<>".]+(?:\.[^\s@<>".]+)+$/;
const LIMITS = { name: 120, email: 254, message: 5000 };
const MESSAGE_MIN = 10;
export const MAX_BODY_BYTES = 16 * 1024;
const FORM_TYPES = /^(?:multipart\/form-data|application\/x-www-form-urlencoded)\b/i;
const HEADER_BREAK = /[\r\n\u0085\u2028\u2029]/;

const reply = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

export function readContact(form) {
  return {
    name: String(form.get("name") ?? "").trim(),
    email: String(form.get("email") ?? "").trim(),
    message: String(form.get("message") ?? "").replace(/\r\n?/g, "\n").trim(),
    trap: String(form.get("leave_empty") ?? "").trim(),
    token: String(form.get("cf-turnstile-response") ?? ""),
  };
}

// Name and email end up in mail headers (subject, reply-to), so a line break there is an injection attempt, not a typo.
export function isValid({ name, email, message }) {
  return (
    name.length > 0 &&
    name.length <= LIMITS.name &&
    !HEADER_BREAK.test(name) &&
    email.length <= LIMITS.email &&
    !HEADER_BREAK.test(email) &&
    EMAIL.test(email) &&
    message.length >= MESSAGE_MIN &&
    message.length <= LIMITS.message
  );
}

export function sameOrigin(request) {
  const origin = request.headers.get("Origin");
  return origin !== null && origin === new URL(request.url).origin;
}

async function passesTurnstile(token, secret, request, fetcher) {
  if (!token || token.length > 2048) return false;
  const body = new URLSearchParams({ secret, response: token });
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) body.set("remoteip", ip);
  try {
    const answer = await (await fetcher(SITEVERIFY, { method: "POST", body })).json();
    return answer.success === true && answer.hostname === new URL(request.url).hostname;
  } catch {
    return false;
  }
}

async function readCapped(stream, limit) {
  if (!stream) return new Uint8Array();
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const body = new Uint8Array(total);
  let at = 0;
  for (const chunk of chunks) {
    body.set(chunk, at);
    at += chunk.byteLength;
  }
  return body;
}

export async function handle(request, env, fetcher = fetch) {
  if (request.method !== "POST") return reply(405, { ok: false, error: "method" });
  if (!sameOrigin(request)) return reply(403, { ok: false, error: "origin" });
  if (!FORM_TYPES.test(request.headers.get("Content-Type") ?? "")) return reply(415, { ok: false, error: "invalid" });
  const declared = request.headers.get("Content-Length");
  if (declared !== null && !/^\d+$/.test(declared)) return reply(400, { ok: false, error: "invalid" });
  if (declared !== null && Number(declared) > MAX_BODY_BYTES) return reply(413, { ok: false, error: "too-large" });
  if (!env.TURNSTILE_SECRET || !env.MAILER) return reply(503, { ok: false, error: "not-configured" });

  let form;
  try {
    const raw = await readCapped(request.body, MAX_BODY_BYTES);
    if (!raw) return reply(413, { ok: false, error: "too-large" });
    form = await new Response(raw, { headers: { "Content-Type": request.headers.get("Content-Type") } }).formData();
  } catch {
    return reply(400, { ok: false, error: "invalid" });
  }
  const contact = readContact(form);
  if (contact.trap) return reply(200, { ok: true });
  if (!isValid(contact)) return reply(422, { ok: false, error: "invalid" });
  if (!(await passesTurnstile(contact.token, env.TURNSTILE_SECRET, request, fetcher))) return reply(403, { ok: false, error: "challenge" });

  const sent = await env.MAILER.fetch("https://contact-mailer.internal/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: contact.name, email: contact.email, message: contact.message, page: request.headers.get("Referer") ?? "" }),
  }).catch(() => null);
  if (!sent?.ok) return reply(502, { ok: false, error: "send-failed" });
  return reply(200, { ok: true });
}

export const onRequest = ({ request, env }) => handle(request, env);
