const oneLine = (value, limit) => String(value ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, limit);

export function letter({ name, email, message, page }, { to, from }) {
  const who = oneLine(name, 120);
  return {
    to,
    from,
    replyTo: oneLine(email, 254),
    subject: `rgment.dev · ${who}`,
    text: `${who} <${oneLine(email, 254)}> wrote from ${oneLine(page, 300) || "rgment.dev"}:\n\n${String(message ?? "").slice(0, 5000)}\n`,
  };
}

export default {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response(null, { status: 405 });
    if (!env.CONTACT_TO || !env.CONTACT_FROM) return new Response("not configured", { status: 503 });
    let body;
    try {
      body = await request.json();
    } catch {
      return new Response("bad request", { status: 400 });
    }
    try {
      await env.EMAIL.send(letter(body, { to: env.CONTACT_TO, from: env.CONTACT_FROM }));
      return new Response(null, { status: 204 });
    } catch (error) {
      console.error(`contact-mailer: ${error instanceof Error ? error.message : String(error)}`);
      return new Response("send failed", { status: 502 });
    }
  },
};
