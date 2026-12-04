import Lenis from "lenis";

declare global {
  interface Window {
    __fxReady?: boolean;
  }
}

window.__fxReady = true;
const root = document.documentElement;
const moving = root.classList.contains("fx");

const calendar = document.querySelector<HTMLElement>("[data-cal]");
if (calendar) calendar.scrollLeft = calendar.scrollWidth;

const links = new Map<string, HTMLAnchorElement>();
for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-sidenav] a")) links.set(link.dataset.to!, link);
const markCurrent = (id: string) => {
  for (const [key, link] of links) {
    if (key === id) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
};
const spy = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) if (entry.isIntersecting) markCurrent(entry.target.id);
  },
  { rootMargin: "-45% 0px -50% 0px" },
);
for (const section of document.querySelectorAll("[data-spy]")) spy.observe(section);

const sidenav = document.querySelector<HTMLElement>("[data-sidenav]");
const hero = document.querySelector<HTMLElement>("[data-spy]");
const lastSection = [...document.querySelectorAll<HTMLElement>("[data-spy]")].at(-1);

if (!moving) {
  sidenav?.classList.remove("away");
} else {
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, autoRaf: true, anchors: { offset: -72 } });

  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        for (const odometer of entry.target.querySelectorAll(".pf-odo")) odometer.classList.add("in");
        seen.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
  );
  for (const element of document.querySelectorAll(".pf-rise, .pf-rise-soft")) seen.observe(element);

  const typed = document.querySelector<HTMLElement>("[data-type]");
  if (typed) {
    const roles: string[] = JSON.parse(typed.dataset.type!);
    let role = 0;
    let shown = roles[0].length;
    let erasing = true;
    const step = () => {
      let wait = erasing ? 45 : 75;
      if (erasing) {
        shown--;
        if (shown <= 0) {
          erasing = false;
          role = (role + 1) % roles.length;
          wait = 350;
        }
      } else {
        shown++;
        if (shown >= roles[role].length) {
          erasing = true;
          wait = 2200;
        }
      }
      typed.textContent = roles[role].slice(0, Math.max(shown, 0));
      setTimeout(step, wait);
    };
    setTimeout(step, 2200);
  }

  const paragraph = document.querySelector<HTMLElement>("[data-glow]");
  const words = paragraph ? [...paragraph.querySelectorAll<HTMLElement>(".pf-w")] : [];
  let lit = -1;
  const frame = () => {
    const height = innerHeight;
    if (paragraph) {
      const box = paragraph.getBoundingClientRect();
      const progress = (height * 0.82 - box.top) / (box.height + height * 0.3);
      const count = Math.max(0, Math.min(words.length, Math.round(progress * words.length)));
      if (count !== lit) {
        words.forEach((word, at) => word.classList.toggle("on", at < count));
        lit = count;
      }
    }
    if (hero && sidenav) sidenav.classList.toggle("away", hero.getBoundingClientRect().bottom >= height * 0.55);
    if (lastSection && innerHeight + scrollY >= root.scrollHeight - 4) markCurrent(lastSection.id);
  };
  lenis.on("scroll", frame);
  addEventListener("resize", frame);
  frame();
}
