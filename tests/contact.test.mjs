import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_BODY_BYTES, handle } from "../functions/api/contact.js";
import mailer, { letter } from "../workers/contact-mailer/index.js";

const SITE = "https://rgment.dev";
const GOOD = { name: "Ana Pérez", email: "ana@example.com", message: "Hola, tengo un proyecto en mente.", "cf-turnstile-response": "token" };

function post(fields, { origin = SITE, headers = {}, body } = {}) {
  const form = new URLSearchParams(fields).toString();
  const payload = body ?? form;
  return new Request(`${SITE}/api/contact`, {
    method: "POST",
    body: payload,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Content-Length": String(new TextEncoder().encode(payload).byteLength),
      ...(origin ? { Origin: origin } : {}),
      ...headers,
    },
  });
}

function setup({ verdict = { success: true, hostname: "rgment.dev" }, mailerStatus = 204 } = {}) {
  const sent = [];
  const verified = [];
  const env = {
    TURNSTILE_SECRET: "secret",
    MAILER: {
      fetch: async (_url, init) => {
        sent.push(JSON.parse(init.body));
        return new Response(null, { status: mailerStatus });
      },
    },
  };
  const fetcher = async (url, init) => {
    verified.push({ url, body: String(init.body) });
    if (verdict instanceof Error) throw verdict;
    return new Response(JSON.stringify(verdict));
  };
  return { env, fetcher, sent, verified };
}

async function call(request, options) {
  const { env, fetcher, sent, verified } = setup(options);
  const response = await handle(request, options?.env ?? env, fetcher);
  return { status: response.status, body: await response.json(), sent, verified };
}

describe("contact function", () => {
  it("sends a valid message once, after Turnstile passes", async () => {
    const result = await call(post(GOOD));
    assert.equal(result.status, 200);
    assert.equal(result.verified.length, 1);
    assert.match(result.verified[0].body, /secret=secret/);
    assert.deepEqual(result.sent.map((one) => one.email), ["ana@example.com"]);
  });

  it("answers only POST", async () => {
    for (const method of ["GET", "PUT", "DELETE", "OPTIONS"]) {
      const response = await handle(new Request(`${SITE}/api/contact`, { method, headers: { Origin: SITE } }), setup().env);
      assert.equal(response.status, 405, method);
    }
  });

  it("refuses another origin and a missing Origin", async () => {
    for (const origin of ["https://evil.example", "https://rgment.dev.evil.example", "null", ""]) {
      const result = await call(post(GOOD, { origin }));
      assert.equal(result.status, 403, origin || "missing");
      assert.equal(result.sent.length, 0);
    }
  });

  it("refuses bodies that are too large, declared or not", async () => {
    const big = await call(post({ ...GOOD, message: "x".repeat(MAX_BODY_BYTES) }));
    assert.equal(big.status, 413);
    const lying = await call(post({ ...GOOD, message: "x".repeat(MAX_BODY_BYTES) }, { headers: { "Content-Length": "100" } }));
    assert.equal(lying.status, 413);
    assert.equal(big.sent.length + lying.sent.length, 0);
  });

  it("accepts a form sent without Content-Length, and still caps what it reads", async () => {
    const plain = (fields) =>
      new Request(`${SITE}/api/contact`, { method: "POST", body: new URLSearchParams(fields).toString(), headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: SITE } });
    const small = await call(plain(GOOD));
    assert.equal(small.status, 200);
    const big = await call(plain({ ...GOOD, message: "x".repeat(MAX_BODY_BYTES) }));
    assert.equal(big.status, 413);
    assert.equal(big.sent.length, 0);
  });

  it("refuses a malformed Content-Length", async () => {
    const result = await call(post(GOOD, { headers: { "Content-Length": "12abc" } }));
    assert.equal(result.status, 413);
  });

  it("refuses a body that is not a form", async () => {
    const result = await call(post(GOOD, { headers: { "Content-Type": "application/json" }, body: JSON.stringify(GOOD) }));
    assert.equal(result.status, 415);
  });

  it("refuses line breaks in fields that reach mail headers", async () => {
    const attempts = [
      { name: "Ana\r\nBcc: victim@example.com" },
      { name: "Ana\nSubject: spam" },
      { name: "Ana\u2028Bcc: x@example.com" },
      { email: "ana@example.com\r\nBcc: victim@example.com" },
      { email: "ana@example.com\nCc: x@example.com" },
    ];
    for (const attempt of attempts) {
      const result = await call(post({ ...GOOD, ...attempt }));
      assert.equal(result.status, 422, JSON.stringify(attempt));
      assert.equal(result.sent.length, 0);
      assert.equal(result.verified.length, 0);
    }
  });

  it("refuses invalid fields before asking Turnstile", async () => {
    const attempts = [{ name: "" }, { name: "x".repeat(121) }, { email: "not-an-email" }, { email: "a@b" }, { email: "<a@b.co>" }, { message: "short" }, { message: "x".repeat(5001) }];
    for (const attempt of attempts) {
      const result = await call(post({ ...GOOD, ...attempt }));
      assert.equal(result.status, 422, JSON.stringify(attempt).slice(0, 60));
      assert.equal(result.verified.length, 0);
    }
  });

  it("sends nothing unless Turnstile passes on this host", async () => {
    const cases = [
      { fields: { ...GOOD, "cf-turnstile-response": "" } },
      { verdict: { success: false, "error-codes": ["invalid-input-response"] } },
      { verdict: { success: true, hostname: "evil.example" } },
      { verdict: { success: true } },
      { verdict: new Error("network down") },
    ];
    for (const { fields = GOOD, verdict } of cases) {
      const result = await call(post(fields), { verdict });
      assert.equal(result.status, 403, JSON.stringify(verdict ?? fields));
      assert.equal(result.sent.length, 0);
    }
  });

  it("pretends success to a bot that fills the trap, and sends nothing", async () => {
    const result = await call(post({ ...GOOD, leave_empty: "https://spam.example" }));
    assert.equal(result.status, 200);
    assert.equal(result.sent.length, 0);
    assert.equal(result.verified.length, 0);
  });

  it("says when it is not configured, without sending", async () => {
    const result = await call(post(GOOD), { env: {} });
    assert.equal(result.status, 503);
    assert.equal(result.body.error, "not-configured");
  });

  it("reports a failed send", async () => {
    const result = await call(post(GOOD), { mailerStatus: 502 });
    assert.equal(result.status, 502);
  });
});

describe("contact mailer", () => {
  const env = (sent) => ({ CONTACT_TO: "to@example.com", CONTACT_FROM: "from@rgment.dev", EMAIL: { send: async (one) => sent.push(one) } });
  const request = (body) => new Request("https://contact-mailer.internal/send", { method: "POST", body: JSON.stringify(body) });

  it("keeps every header field on one line", () => {
    const mail = letter({ name: "Ana\r\nBcc: x@example.com", email: "a@b.co\nCc: y@example.com", message: "hi\r\nthere", page: "https://rgment.dev/\r\nX: y" }, { to: "t", from: "f" });
    for (const field of [mail.subject, mail.replyTo, mail.to, mail.from]) assert.doesNotMatch(field, /[\r\n]/);
  });

  it("refuses header breaks that reach it directly", async () => {
    const sent = [];
    const response = await mailer.fetch(request({ name: "Ana\r\nBcc: x@example.com", email: "a@b.co", message: "hello there" }), env(sent));
    assert.equal(response.status, 400);
    assert.equal(sent.length, 0);
  });

  it("sends a clean message to the configured address only", async () => {
    const sent = [];
    const response = await mailer.fetch(request({ name: "Ana", email: "a@b.co", message: "hello there", to: "victim@example.com" }), env(sent));
    assert.equal(response.status, 204);
    assert.equal(sent[0].to, "to@example.com");
    assert.equal(sent[0].replyTo, "a@b.co");
  });

  it("answers only POST and needs its configuration", async () => {
    assert.equal((await mailer.fetch(new Request("https://contact-mailer.internal/send"), env([]))).status, 405);
    assert.equal((await mailer.fetch(request({ name: "a", email: "a@b.co", message: "m" }), {})).status, 503);
  });
});
