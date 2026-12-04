declare global {
  interface Window {
    turnstile?: { reset: (widget?: string | HTMLElement) => void };
  }
}

const form = document.querySelector<HTMLFormElement>("[data-contact]");
const status = form?.querySelector<HTMLElement>("[data-contact-status]");
const button = form?.querySelector<HTMLButtonElement>("button[type=submit]");

const REASONS: Record<string, string> = { invalid: "invalid", "too-large": "invalid", challenge: "challenge", "not-configured": "unavailable" };

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!status || !button) return;
  const say = (key: string) => form.dataset[key] ?? "";
  button.disabled = true;
  status.textContent = say("sending");
  try {
    const response = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    const answer = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (response.ok && answer.ok) {
      form.reset();
      status.textContent = say("sent");
    } else {
      status.textContent = say(REASONS[answer.error ?? ""] ?? "failed");
    }
  } catch {
    status.textContent = say("failed");
  } finally {
    window.turnstile?.reset();
    button.disabled = false;
  }
});

export {};
