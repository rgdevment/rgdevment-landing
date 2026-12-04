const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const EMAIL = /^[^\s@<>"]+@[^\s@<>".]+(?:\.[^\s@<>".]+)+$/;
const LIMITS = { name: 120, email: 254, message: 5000 };
const MESSAGE_MIN = 10;

const reply = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

const oneLine = (value, limit) => String(value ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, limit);

export function readContact(form) {
  return {
    name: oneLine(form.get("name"), LIMITS.name + 1),
    email: oneLine(form.get("email"), LIMITS.email + 1),
    message: String(form.get("message") ?? "").replace(/\r\n?/g, "\n").trim(),
    trap: String(form.get("leave_empty") ?? "").trim(),
    token: String(form.get("cf-turnstile-response") ?? ""),
  };
}

export function isValid({ name, email, message }) {
  return (
    name.length > 0 &&
    name.length <= LIMITS.name &&
    email.length <= LIMITS.email &&
    EMAIL.test(email) &&
    message.length >= MESSAGE_MIN &&
    message.length <= LIMITS.message
  );
}

async function passesTurnstile(token, secret, request, fetcher) {
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  const ip = request.headers.get("CF-Connecting-IP");
  if (ip) body.set("remoteip", ip);
  try {
    const answer = await (await fetcher(SITEVERIFY, { method: "POST", body })).json();
    return answer.success === true && (!answer.hostname || answer.hostname === new URL(request.url).hostname);
  } catch {
    return false;
  }
}

export async function handle(request, env, fetcher = fetch) {
  if (request.method !== "POST") return reply(405, { ok: false, error: "method" });
  if (!env.TURNSTILE_SECRET || !env.MAILER) return reply(503, { ok: false, error: "not-configured" });

  let form;
  try {
    form = await request.formData();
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
