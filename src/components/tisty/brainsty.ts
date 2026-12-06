// Seeded, so the build writes the last picture into the HTML (restMarkup) and the browser draws the same network (start).

export const LOOP = 13.4;
export const REST = 8.6;

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const hold = (t: number, a: number, b: number, c: number, d: number) => Math.min(seg(t, a, b), 1 - seg(t, c, d));
const keys = (list: number[][], t: number) => {
  let i = 0;
  while (i < list.length - 2 && t >= list[i + 1][0]) i++;
  const [a, b] = [list[i], list[i + 1]];
  const k = smooth(seg(t, a[0], b[0]));
  return a.map((v, j) => lerp(v, b[j], k));
};
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

const PAL: [string, string][] = [
  ["#ffd08a", "#f5a142"],
  ["#9ccff5", "#3f9ae6"],
  ["#ffb3c1", "#ec7894"],
  ["#c6abf2", "#9474d6"],
  ["#f2d27a", "#d2a52e"],
  ["#a8fff2", "#2fcdb6"],
  ["#97da78", "#4aa83a"],
  ["#dcdae2", "#9e9ca8"],
  ["#b9a3ec", "#8a6fd6"],
  ["#a3a1ad", "#7d7b88"],
  ["#9cbad3", "#4f7491"],
];
const TASK = 0;
const DOC = 1;
const TAG = 2;
const FILE = 3;
const STILL = 0.15 + 0.1 * 2.2;

export type Named = "agent" | "task" | "copypaste" | "mac" | "panel" | "interfaz" | "avisar" | "link";
type Node = { x: number; y: number; z: number; size: number; col: number; kind: number; alpha: number; g: number; done: boolean; ic: boolean; name?: Named };
type Net = ReturnType<typeof build>;
type Group = [colour: number, kind: number, count: number, x: number, y: number, z: number, spread: number];

const GROUPS: Group[] = [
  [0, TASK, 300, -0.55, 0.35, -0.75, 0.5],
  [0, DOC, 70, -0.45, -0.35, -0.8, 0.35],
  [1, TASK, 230, 0.65, -0.05, -0.65, 0.45],
  [2, TASK, 80, 0.3, 0.75, -0.55, 0.3],
  [3, TASK, 110, 0, 0.55, -0.8, 0.45],
  [7, DOC, 130, 0.1, -0.85, -0.45, 0.35],
  [5, DOC, 35, -0.9, 0.05, -0.4, 0.25],
  [5, DOC, 15, 0.05, -0.7, -0.6, 0.12],
  [6, DOC, 35, 0.6, -0.65, -0.35, 0.3],
  [4, TASK, 20, 0, 0, -1, 0.9],
  [0, TASK, 150, 0.4, 0.2, 0.85, 0.5],
  [1, TASK, 120, -0.6, 0, 0.75, 0.5],
  [7, DOC, 60, 0, -0.6, 0.75, 0.4],
  [3, TASK, 50, 0, 0.5, 0.8, 0.4],
  [7, DOC, 110, 0, -0.2, -0.4, 1.3],
  [9, FILE, 120, 0, 0, 0, 3],
  [8, TAG, 50, 0, 0, 0, 3],
];

const NEIGHBOURHOOD: [name: Named, kind: number, colour: number, x: number, y: number, z: number, size: number][] = [
  ["agent", TAG, 8, 0, 0, 0, 4.2],
  ["task", TASK, 3, -19, 17, -6, 3.3],
  ["copypaste", TAG, 8, -37, -118, 12, 2.9],
  ["mac", TASK, 3, -32, -67, 2, 3.3],
  ["panel", TAG, 8, 88, 44, 10, 2.9],
  ["interfaz", TAG, 8, -243, 126, 18, 2.9],
  ["avisar", TASK, 3, -50, 161, -4, 3.3],
  ["link", TASK, 10, 85, 296, -12, 3.6],
];

const build = (count: number) => {
  const r = rng(20261127);
  const gauss = () => (r() + r() + r() - 1.5) * 0.9;
  const all: Node[] = [];
  GROUPS.forEach(([col, kind, n, dx, dy, dz, s], g) => {
    for (let i = 0; i < n; i++) {
      let x = dx + gauss() * s;
      let y = dy + gauss() * s;
      let z = dz + gauss() * s;
      const len = Math.hypot(x, y, z) || 1;
      const rad = 0.42 + 0.58 * Math.sqrt(r());
      x = (x / len) * 1.45 * rad;
      y = (y / len) * rad;
      z = (z / len) * rad;
      const size = kind === TASK ? 5.8 + 10 * r() ** 3 : kind === DOC ? 7 + 14 * r() ** 4 : kind === TAG ? 3 : 2.8;
      const alpha = kind === TASK && r() < 0.45 ? 0.5 : kind === FILE ? 0.55 : 1;
      all.push({ x, y, z, size, col, kind, alpha, g, done: r() < 0.7, ic: r() < 0.16 });
    }
  });
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  const nodes = all.slice(0, count);

  const cos = Math.cos(STILL);
  const sin = Math.sin(STILL);
  const unturn = (x: number, y: number, z: number) => ({ x: x * cos - z * sin, y, z: x * sin + z * cos });
  const turned = { x: 0.06, y: 0.2, z: -0.34 };
  const pixel = 0.6 / 1065;
  const special = {} as Record<Named, number>;
  for (const [name, kind, col, px, py, pz, size] of NEIGHBOURHOOD) {
    const p = unturn(turned.x + px * pixel, turned.y + py * pixel, turned.z + pz * pixel * 4);
    special[name] = nodes.length;
    nodes.push({ ...p, size, col, kind, alpha: 1, g: -1, done: true, ic: true, name });
  }
  const around: number[] = [];
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2;
    const b = (r() - 0.5) * 2.4;
    const d = 0.03 + 0.13 * r();
    const kind = r() < 0.22 ? TAG : TASK;
    const col = kind === TAG ? 8 : [1, 1, 0, 5, 3, 2][Math.floor(r() * 6)];
    const p = unturn(turned.x + Math.cos(a) * d * 1.4, turned.y + Math.sin(a) * d, turned.z + b * d * 0.9 + 0.05);
    around.push(nodes.length);
    nodes.push({ ...p, size: 3 + 2 * r(), col, kind, alpha: 0.85, g: -2, done: r() < 0.8, ic: true });
  }

  const WRITTEN = 0;
  const RAY = 1;
  const MENTION = 2;
  const OWN = 3;
  const ea: number[] = [];
  const eb: number[] = [];
  const kind: number[] = [];
  const link = (a: number, b: number, k = WRITTEN) => {
    ea.push(a);
    eb.push(b);
    kind.push(k);
  };
  const byGroup = new Map<number, number[]>();
  nodes.forEach((n, i) => {
    if (n.g < 0) return;
    if (!byGroup.has(n.g)) byGroup.set(n.g, []);
    byGroup.get(n.g)!.push(i);
  });
  const d2 = (a: number, b: number) => (nodes[a].x - nodes[b].x) ** 2 + (nodes[a].y - nodes[b].y) ** 2 + (nodes[a].z - nodes[b].z) ** 2;
  nodes.forEach((n, i) => {
    if (n.g < 0 || n.kind === TAG) return;
    const mates = byGroup.get(n.g)!;
    for (let round = 0; round < (r() < 0.4 ? 2 : 1); round++) {
      let best = -1;
      for (let c = 0; c < 7; c++) {
        const j = mates[Math.floor(r() * mates.length)];
        if (j !== i && (best < 0 || d2(i, j) < d2(i, best))) best = j;
      }
      if (best >= 0) link(i, best);
    }
  });
  const plain = nodes.map((_, i) => i).filter((i) => nodes[i].g >= 0 && nodes[i].kind !== TAG);
  nodes.forEach((n, i) => {
    if (n.kind !== TAG || n.g < 0) return;
    const want = 6 + Math.floor(r() * 16);
    for (let c = 0, got = 0; c < 400 && got < want; c++) {
      const j = plain[Math.floor(r() * plain.length)];
      if (d2(i, j) < 0.36) {
        link(i, j);
        got++;
      }
    }
  });
  const tasks = plain.filter((i) => nodes[i].kind === TASK);
  for (let c = 0; c < 800; c++) link(special.agent, tasks[Math.floor(r() * tasks.length)], RAY);
  for (const i of around) if (nodes[i].kind === TASK && r() < 0.8) link(special.agent, i, RAY);
  for (const tag of ["agent", "copypaste", "panel", "interfaz"] as const) link(special.task, special[tag], OWN);
  link(special.mac, special.copypaste, OWN);
  link(special.avisar, special.agent, OWN);
  link(special.link, special.panel, OWN);
  link(around[3], around[17], MENTION);
  link(around[8], around[30], MENTION);
  const alike = [special.mac, special.avisar, special.link];

  const next: number[][] = nodes.map(() => []);
  ea.forEach((a, i) => {
    if (kind[i] !== WRITTEN) return;
    next[a].push(eb[i]);
    next[eb[i]].push(a);
  });
  const walkers: { path: number[]; off: number }[] = [];
  for (let w = 0; w < 14; w++) {
    let at = plain[Math.floor(r() * plain.length)];
    const path = [at];
    for (let h = 0; h < 4; h++) {
      const out = next[at];
      at = out.length ? out[Math.floor(r() * out.length)] : at;
      path.push(at);
    }
    walkers.push({ path, off: r() * 7 });
  }
  return { nodes, ea, eb, kind, special, alike, walkers, turned };
};

type Focus = { x: number; y: number; d: number };
const D0 = 3.1;
const CLOSE = 0.16;

const camera = (net: Net, t: number, focus: Focus) => {
  const w = 0.1;
  let yaw: number;
  if (t < 2) yaw = 0.15 + w * t;
  else if (t < 2.4) {
    const x = t - 2;
    yaw = 0.15 + w * (2 + x - (x * x) / 0.8);
  } else if (t < 11.9) yaw = STILL;
  else yaw = STILL + w * (t - 11.9) * seg(t, 11.9, 12.6);
  const H = net.turned;
  const dh = H.z + D0;
  const globe = { x: 0, y: 0, z: -D0 };
  // Flying in along the line to #agent keeps it on the point under the pointer.
  const fly = (d: number) => ({ x: H.x - (d * H.x) / dh, y: H.y - (d * H.y) / dh, z: H.z - d });
  const d2 = 0.62 * focus.d * (1 + 0.08 * seg(t, 6.6, 10.6));
  const there = { x: H.x - d2 * focus.x, y: H.y - d2 * focus.y, z: H.z - d2 };
  let cam = globe;
  let dist = D0;
  if (t >= 2.7 && t < 5.4) {
    const e = ease(seg(t, 2.7, 3.5));
    dist = dh * (CLOSE / dh) ** e * (1 - 0.05 * seg(t, 3.5, 5.4));
    cam = fly(dist);
  } else if (t >= 5.4 && t < 10.7) {
    const k = ease(seg(t, 5.4, 6.4));
    const from = fly(CLOSE * 0.95);
    cam = { x: lerp(from.x, there.x, k), y: lerp(from.y, there.y, k), z: lerp(from.z, there.z, k) };
    dist = lerp(CLOSE * 0.95, d2, k);
  } else if (t >= 10.7) {
    const e = ease(seg(t, 10.7, 11.9));
    const far = Math.hypot(globe.x - H.x, globe.y - H.y, globe.z - H.z);
    const s = (d2 * (far / d2) ** e - d2) / (far - d2);
    cam = { x: lerp(there.x, globe.x, s), y: lerp(there.y, globe.y, s), z: lerp(there.z, globe.z, s) };
    dist = lerp(d2, D0, s);
  }
  return { yaw, cam, dist };
};

const phases = (t: number) => ({
  icons: hold(t, 3.3, 3.5, 5.45, 5.65),
  rays: hold(t, 3.3, 3.5, 5.4, 5.75),
  picked: hold(t, 5.4, 5.75, 10.55, 10.95),
  alike: seg(t, 7.0, 7.8) * (1 - seg(t, 10.4, 10.8)),
  close: hold(t, 3.8, 4.2, 4.9, 5.2),
  labels: hold(t, 6.1, 6.7, 10.35, 10.75),
  hubTip: hold(t, 2.2, 2.32, 2.85, 2.95),
  taskTip: hold(t, 5.0, 5.1, 5.45, 5.6),
  card: hold(t, 5.4, 5.65, 10.35, 10.6),
  like: hold(t, 7.0, 7.1, 10.3, 10.4),
  facts: [hold(t, 3.7, 3.8, 5.25, 5.3), hold(t, 5.3, 5.4, 6.95, 7.0), hold(t, 7.0, 7.1, 10.5, 10.6)],
});

// Sized for the network beside the card on a wide screen; on a narrow one it stretches until the script draws it.
export const restMarkup = () => {
  const net = build(1800);
  const W = 1048;
  const H = 529;
  const F = 0.9 * Math.min(W, H * 1.62);
  const { yaw, cam } = camera(net, REST, { x: (700 * 0.44 - W / 2) / F, y: (-0.06 * H) / F, d: 1 });
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const at = net.nodes.map((n) => {
    const z = -n.x * s + n.z * c - cam.z;
    const x = W / 2 + ((n.x * c + n.z * s - cam.x) * F) / z;
    const y = H / 2 + ((n.y - cam.y) * F) / z;
    return { x, y, z, on: z > 0.05 && x > -20 && x < W + 20 && y > -20 && y < H + 20 };
  });
  const r = Math.round;
  const segment = (a: number, b: number) => `M${r(at[a].x)} ${r(at[a].y)}L${r(at[b].x)} ${r(at[b].y)}`;
  const t = at[net.special.task];
  const nearby = (p: { x: number; y: number }) => Math.hypot(p.x - t.x, p.y - t.y) < 340;
  const lines: string[] = [];
  const own: string[] = [];
  net.ea.forEach((a, e) => {
    const b = net.eb[e];
    if (net.kind[e] === 0 && at[a].on && at[b].on && nearby(at[a]) && lines.length < 160) lines.push(segment(a, b));
    if (net.kind[e] === 3) own.push(segment(a, b));
  });
  const curves = net.alike.map((b) => {
    const B = at[b];
    return `M${r(t.x)} ${r(t.y)}Q${r((t.x + B.x) / 2 - (B.y - t.y) * 0.22)} ${r((t.y + B.y) / 2 + (B.x - t.x) * 0.22)} ${r(B.x)} ${r(B.y)}`;
  });
  const dots = new Map<number, string[]>();
  net.nodes.forEach((n, i) => {
    const p = at[i];
    if (!p.on || n.name || n.g === -2 || i % 3 !== 0) return;
    const d = Math.min(n.size * (D0 / p.z) ** 0.7, 9) / 2;
    if (!dots.has(n.col)) dots.set(n.col, []);
    dots
      .get(n.col)!
      .push(
        n.kind === DOC
          ? `<rect x="${r(p.x - d)}" y="${r(p.y - d)}" width="${r(d * 2)}" height="${r(d * 2)}" rx="1"/>`
          : `<circle cx="${r(p.x)}" cy="${r(p.y)}" r="${Math.max(1, r(d))}"/>`,
      );
  });
  const near = Object.values(net.special).map((i) => {
    const n = net.nodes[i];
    const p = at[i];
    return `<circle cx="${r(p.x)}" cy="${r(p.y)}" r="${r(Math.max(5, (n.size * (D0 / p.z) ** 0.7) / 2))}" fill="${PAL[n.col][1]}"/>`;
  });
  const svg =
    `<svg class="tb-rest" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">` +
    `<path d="${lines.join("")}" class="tb-rest-line"/>` +
    [...dots].map(([k, list]) => `<g fill="${PAL[k][1]}" opacity=".24">${list.join("")}</g>`).join("") +
    `<path d="${own.join("")}" class="tb-rest-own"/>` +
    `<path d="${curves.join("")}" class="tb-rest-like"/>` +
    near.join("") +
    `<circle cx="${r(t.x)}" cy="${r(t.y)}" r="9" class="tb-rest-ring"/></svg>`;
  const labels = {} as Record<Named, [number, number]>;
  for (const [name, i] of Object.entries(net.special) as [Named, number][]) {
    labels[name] = [r(((at[i].x + 9) / W) * 1000) / 10, r(((at[i].y - 9) / H) * 1000) / 10];
  }
  return { svg, labels };
};

type Art = { circle: HTMLCanvasElement; square: HTMLCanvasElement; bokeh: HTMLCanvasElement }[];

// Each glow is painted once per colour and theme: shadowBlur or filters per node would cost every frame.
const sprites = (dark: boolean): Art => {
  const make = (paint: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    paint(c.getContext("2d")!);
    return c;
  };
  return PAL.map(([light, colour]) => {
    const core = dark ? light : colour;
    const halo = (g: CanvasRenderingContext2D) => {
      const grd = g.createRadialGradient(32, 32, 6, 32, 32, 32);
      grd.addColorStop(0, colour + (dark ? "aa" : "55"));
      grd.addColorStop(0.45, colour + (dark ? "38" : "16"));
      grd.addColorStop(1, colour + "00");
      g.fillStyle = grd;
      g.fillRect(0, 0, 64, 64);
    };
    return {
      circle: make((g) => {
        halo(g);
        g.fillStyle = core;
        g.beginPath();
        g.arc(32, 32, 9.6, 0, Math.PI * 2);
        g.fill();
      }),
      square: make((g) => {
        halo(g);
        g.fillStyle = core;
        g.beginPath();
        g.roundRect(22.4, 22.4, 19.2, 19.2, 2.5);
        g.fill();
      }),
      bokeh: make((g) => {
        const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        grd.addColorStop(0, colour + (dark ? "c0" : "60"));
        grd.addColorStop(0.78, colour + (dark ? "a0" : "48"));
        grd.addColorStop(1, colour + "00");
        g.fillStyle = grd;
        g.fillRect(0, 0, 64, 64);
      }),
    };
  });
};

const INK_DARK = { line: "#d4d2e0", lineA: 0.05, ray: "#a782f2", own: "#a48ad8", like: "#d9a93e", walk: "#ffffff", mention: "#c9c7d6", picked: "#ffffff", tag: "#a98be8" };
const INK_LIGHT = { line: "#3c3630", lineA: 0.07, ray: "#6f52cc", own: "#7a5cd6", like: "#b07c1c", walk: "#86601a", mention: "#6e6860", picked: "#141210", tag: "#7a5cd6" };
const NEAR = 0.012;
const FRAME_MS = 32;

export const start = (film: HTMLElement, facts: HTMLElement[]) => {
  const graph = film.querySelector<HTMLElement>(".tb-graph")!;
  const canvas = graph.querySelector("canvas")!;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const cursor = film.querySelector<SVGElement>(".tb-cursor")!;
  const hubTip = film.querySelector<HTMLElement>("[data-tip='agent']")!;
  const taskTip = film.querySelector<HTMLElement>("[data-tip='task']")!;
  const card = film.querySelector<HTMLElement>(".tb-card")!;
  const like = film.querySelector<HTMLElement>(".tb-like")!;
  const labels = [...film.querySelectorAll<HTMLElement>(".tb-lab")];
  const turn = film.querySelector<HTMLButtonElement>(".tb-turn")!;
  labels.forEach((el) => {
    el.style.removeProperty("left");
    el.style.removeProperty("top");
  });

  const small = () => film.clientWidth < 700;
  let narrow = small();
  let net = build(narrow ? 800 : 1800);
  let N = 0;
  let VX = new Float32Array(0);
  let VY = VX;
  let VZ = VX;
  let SX = VX;
  let SY = VX;
  let order = new Uint16Array(0);
  const make = () => {
    net = build(narrow ? 800 : 1800);
    N = net.nodes.length;
    VX = new Float32Array(N);
    VY = new Float32Array(N);
    VZ = new Float32Array(N);
    SX = new Float32Array(N);
    SY = new Float32Array(N);
    order = Uint16Array.from({ length: N }, (_, i) => i);
  };
  make();

  let dark = false;
  let art: Art = [];
  let ink = INK_LIGHT;
  const theme = () => {
    const [r, g, b] = getComputedStyle(film).getPropertyValue("--surface").trim().split(/\s+/).map(Number);
    const now = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.4;
    if (art.length && now === dark) return;
    dark = now;
    art = sprites(dark);
    ink = dark ? INK_DARK : INK_LIGHT;
  };

  let W = 1;
  let Hh = 1;
  let K = 1;
  let F = 1;
  let dpr = 1;
  let focus: Focus = { x: 0, y: 0, d: 1 };
  let box = { w: 1, h: 1, x: 0, y: 0 };
  const size = () => {
    const cssW = graph.clientWidth;
    const cssH = graph.clientHeight;
    box = { w: cssW, h: cssH, x: graph.offsetLeft, y: graph.offsetTop };
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.2e6 / Math.max(1, cssW * cssH)));
    W = canvas.width = Math.max(1, Math.round(cssW * dpr));
    Hh = canvas.height = Math.max(1, Math.round(cssH * dpr));
    K = W / 1183;
    if (narrow !== small()) {
      narrow = small();
      make();
    }
    F = narrow ? 1.15 * W : 0.9 * Math.min(W, Hh * 1.62);
    focus = narrow
      ? { x: (-0.04 * W) / F, y: (card.offsetTop * dpr * 0.45 - Hh / 2) / F, d: 0.55 }
      : { x: (card.offsetLeft * dpr * 0.44 - W / 2) / F, y: (-0.06 * Hh) / F, d: 1 };
  };

  const project = (t: number) => {
    const { yaw, cam } = camera(net, t, focus);
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    for (let i = 0; i < N; i++) {
      const n = net.nodes[i];
      VX[i] = n.x * c + n.z * s - cam.x;
      VY[i] = n.y - cam.y;
      VZ[i] = -n.x * s + n.z * c - cam.z;
      const k = F / VZ[i];
      SX[i] = W / 2 + VX[i] * k;
      SY[i] = Hh / 2 + VY[i] * k;
    }
  };

  // Lines that pass behind the camera are cut where they cross it, or they would flip across the screen.
  const line = (a: number, b: number) => {
    let [ax, ay, az] = [VX[a], VY[a], VZ[a]];
    let [bx, by, bz] = [VX[b], VY[b], VZ[b]];
    if (az < NEAR && bz < NEAR) return;
    if (az < NEAR) {
      const k = (NEAR - az) / (bz - az);
      [ax, ay, az] = [ax + (bx - ax) * k, ay + (by - ay) * k, NEAR];
    } else if (bz < NEAR) {
      const k = (NEAR - bz) / (az - bz);
      [bx, by, bz] = [bx + (ax - bx) * k, by + (ay - by) * k, NEAR];
    }
    ctx.moveTo(W / 2 + (ax * F) / az, Hh / 2 + (ay * F) / az);
    ctx.lineTo(W / 2 + (bx * F) / bz, Hh / 2 + (by * F) / bz);
  };
  const stroke = (kind: number) => {
    ctx.beginPath();
    for (let e = 0; e < net.ea.length; e++) if (net.kind[e] === kind) line(net.ea[e], net.eb[e]);
    ctx.stroke();
  };

  const icon = (n: Node, x: number, y: number, a: number) => {
    const s = Math.max(4.5, 6.5 * K);
    ctx.globalAlpha = a;
    ctx.strokeStyle = n.kind === TAG ? ink.tag : PAL[n.col][1];
    ctx.lineWidth = Math.max(1.3, 1.6 * K);
    ctx.beginPath();
    if (n.kind === TAG) {
      ctx.moveTo(x - s * 0.35, y - s);
      ctx.lineTo(x - s * 0.55, y + s);
      ctx.moveTo(x + s * 0.55, y - s);
      ctx.lineTo(x + s * 0.35, y + s);
      ctx.moveTo(x - s, y - s * 0.35);
      ctx.lineTo(x + s, y - s * 0.35);
      ctx.moveTo(x - s * 1.05, y + s * 0.35);
      ctx.lineTo(x + s * 0.95, y + s * 0.35);
    } else if (n.done) {
      ctx.moveTo(x - s, y);
      ctx.lineTo(x - s * 0.3, y + s * 0.65);
      ctx.lineTo(x + s, y - s * 0.7);
    } else {
      ctx.roundRect(x - s, y - s, s * 2, s * 2, s * 0.35);
      ctx.moveTo(x - s * 0.5, y);
      ctx.lineTo(x - s * 0.1, y + s * 0.4);
      ctx.lineTo(x + s * 0.55, y - s * 0.4);
    }
    ctx.stroke();
  };

  const scene = (t: number, base: number) => {
    const ph = phases(t);
    const { dist } = camera(net, t, focus);
    project(t);
    const sp = net.special;
    const dim = 1 - 0.72 * ph.picked;

    ctx.lineWidth = Math.max(1, 0.9 * K);
    ctx.strokeStyle = ink.line;
    ctx.globalAlpha = base * (dist > 1 ? ink.lineA : ink.lineA * 1.5) * (1 - 0.3 * ph.picked) * (1 - 0.6 * ph.rays);
    stroke(0);

    const ray = (dark ? 0.025 : 0.02) + 0.09 * ph.rays;
    if (ray * (1 - ph.picked) > 0.005) {
      ctx.strokeStyle = ink.ray;
      ctx.globalAlpha = base * ray * (1 - ph.picked);
      stroke(1);
    }
    if (ph.rays > 0 && VZ[sp.agent] > NEAR) {
      const R = Math.max(14, 26 * K);
      ctx.globalAlpha = base * ph.rays;
      ctx.drawImage(art[8].circle, SX[sp.agent] - R, SY[sp.agent] - R, R * 2, R * 2);
    }
    if (ph.icons > 0) {
      ctx.setLineDash([5 * K, 5 * K]);
      ctx.strokeStyle = ink.mention;
      ctx.globalAlpha = base * 0.45 * ph.icons;
      stroke(2);
      ctx.setLineDash([]);
    }
    if (ph.picked > 0 || ph.icons > 0) {
      ctx.strokeStyle = ink.own;
      ctx.lineWidth = Math.max(1, 1.2 * K);
      ctx.globalAlpha = base * 0.6 * Math.max(ph.picked, ph.icons * 0.4);
      stroke(3);
    }
    if (ph.alike > 0) {
      ctx.strokeStyle = ink.like;
      ctx.lineWidth = Math.max(1.4, 1.6 * K);
      ctx.globalAlpha = base * 0.8 * Math.min(1, ph.alike * 3);
      ctx.beginPath();
      const a = sp.task;
      const upto = smooth(ph.alike);
      for (const b of net.alike) {
        if (VZ[a] < NEAR || VZ[b] < NEAR) continue;
        const cx = (SX[a] + SX[b]) / 2 - (SY[b] - SY[a]) * 0.22;
        const cy = (SY[a] + SY[b]) / 2 + (SX[b] - SX[a]) * 0.22;
        ctx.moveTo(SX[a], SY[a]);
        for (let i = 1; i <= 24; i++) {
          const u = (i / 24) * upto;
          ctx.lineTo((1 - u) ** 2 * SX[a] + 2 * (1 - u) * u * cx + u * u * SX[b], (1 - u) ** 2 * SY[a] + 2 * (1 - u) * u * cy + u * u * SY[b]);
        }
      }
      ctx.stroke();
    }

    const flying = (t > 2.6 && t < 3.6) || (t > 10.7 && t < 11.9);
    if (flying) order.sort((a, b) => VZ[b] - VZ[a]);
    const shapes = 1 - ph.icons;
    const soft = 0.8 * hold(t, 2.85, 3.0, 3.2, 3.4);
    const pad = 40 * K;
    for (let o = 0; o < N; o++) {
      const i = flying ? order[o] : o;
      const z = VZ[i];
      if (z < NEAR * 2) continue;
      const x = SX[i];
      const y = SY[i];
      if (x < -pad * 6 || x > W + pad * 6 || y < -pad * 6 || y > Hh + pad * 6) continue;
      const n = net.nodes[i];
      const named = n.name !== undefined;
      const depth = clamp(1 - Math.max(0, z - dist) * 0.32, 0.26, 1);
      let a = base * n.alpha * depth * (named ? 1 : dim);
      if (n.g === -2) a *= 1 - 0.85 * ph.picked;
      const d = Math.min(n.size * K * (D0 / z) ** 0.7, lerp(W * 0.06, 9 * K, ph.picked));
      const s = art[n.col];
      if (shapes > 0 && a > 0.01) {
        const defocus = Math.max(clamp((0.78 * dist - z) / (0.5 * dist)), soft) * (1 - ph.picked);
        const w = d / 0.3;
        if (defocus < 1) {
          ctx.globalAlpha = a * shapes * (1 - defocus);
          ctx.drawImage(n.kind === DOC ? s.square : s.circle, x - w / 2, y - w / 2, w, w);
        }
        if (defocus > 0) {
          const b = d * 1.4;
          ctx.globalAlpha = a * shapes * defocus * 0.75;
          ctx.drawImage(s.bokeh, x - b / 2, y - b / 2, b, b);
        }
      }
      if (ph.icons > 0 && n.ic && n.kind !== FILE && z < 1.4 && x > -pad && x < W + pad && y > -pad && y < Hh + pad) {
        icon(n, x, y, base * ph.icons * clamp(1.5 - z) * (n.g === -2 || named ? 1 : 0.8));
      }
    }

    if (ph.picked > 0) {
      for (const i of Object.values(sp)) {
        if (VZ[i] < NEAR) continue;
        const n = net.nodes[i];
        const w = Math.max(10 * K, 7, n.size * K * (D0 / VZ[i]) ** 0.7) / 0.3;
        ctx.globalAlpha = base * ph.picked;
        ctx.drawImage(art[n.col].circle, SX[i] - w / 2, SY[i] - w / 2, w, w);
      }
      ctx.strokeStyle = ink.picked;
      ctx.lineWidth = Math.max(1.2, 1.4 * K);
      ctx.globalAlpha = base * 0.55 * ph.picked;
      ctx.beginPath();
      ctx.arc(SX[sp.task], SY[sp.task], Math.max(8, 9 * K), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = ink.walk;
    for (const w of net.walkers) {
      for (let trail = 0; trail < 3; trail++) {
        const p = (t + LOOP + w.off - trail * 0.12) / 7;
        const h = Math.floor(p) % (w.path.length - 1);
        const a = w.path[h];
        const b = w.path[h + 1];
        if (VZ[a] < NEAR || VZ[b] < NEAR) continue;
        const k = smooth(p - Math.floor(p));
        ctx.globalAlpha = base * (trail === 0 ? 0.95 : 0.35 / trail) * (1 - 0.4 * ph.picked);
        ctx.beginPath();
        ctx.arc(lerp(SX[a], SX[b], k), lerp(SY[a], SY[b], k), Math.max(1.3, (trail === 0 ? 1.9 : 1.4) * K), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  const place = (el: HTMLElement | SVGElement, x: number, y: number) => {
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  };
  const screenOf = (name: Named, t: number): [number, number] => {
    project(t);
    const i = net.special[name];
    return [SX[i] / dpr, SY[i] / dpr];
  };
  let marks = { hub: [0, 0], task: [0, 0] };

  const draw = (t: number) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, Hh);
    // The last half second blends into the first, so the turning globe has no seam where the loop closes.
    const blend = seg(t, LOOP - 0.5, LOOP);
    if (blend > 0) scene(t - LOOP, blend);
    scene(t, 1 - blend);
    ctx.globalAlpha = 1;

    const ph = phases(t);
    const sp = net.special;
    const [ex, ey] = [box.w * 0.82, box.h * 0.9];
    const [, cx, cy] = keys(
      [
        [0, ex, ey],
        [1.3, ex, ey],
        [2.15, marks.hub[0], marks.hub[1]],
        [4.6, marks.hub[0], marks.hub[1]],
        [5.0, marks.task[0], marks.task[1]],
        [6.0, marks.task[0], marks.task[1]],
        [6.6, marks.task[0] + 30, marks.task[1] + 40],
        [LOOP, ex, ey],
      ],
      t,
    );
    place(cursor, box.x + cx, box.y + cy);
    cursor.style.opacity = String(hold(t, 1.2, 1.45, 6.0, 6.4));
    cursor.style.scale = String(1 - 0.15 * (hold(t, 2.6, 2.64, 2.68, 2.72) + hold(t, 5.25, 5.29, 5.33, 5.37)));

    hubTip.style.opacity = String(ph.hubTip);
    if (ph.hubTip > 0) place(hubTip, SX[sp.agent] / dpr + 12, SY[sp.agent] / dpr - 30);
    taskTip.style.opacity = String(ph.taskTip);
    if (ph.taskTip > 0) place(taskTip, SX[sp.task] / dpr + 12, SY[sp.task] / dpr + 8);

    card.style.opacity = String(ph.card);
    card.style.translate = narrow ? `0 ${(1 - ph.card) * 14}px` : `${(1 - ph.card) * 14}px 0`;
    like.classList.toggle("tb-on", ph.like > 0.5);
    facts.forEach((one, i) => one.classList.toggle("tb-on", (ph.facts[i] ?? 0) > 0.5));

    labels.forEach((el, n) => {
      const name = el.dataset.node as Named;
      const i = sp[name];
      const close = name === "task" ? 0 : ph.close;
      const hidden = narrow && el.dataset.long !== undefined;
      const k = hidden || VZ[i] <= NEAR ? 0 : Math.max(ph.labels * clamp(ph.labels * 3 - n * 0.25), close);
      el.style.opacity = String(k);
      if (k > 0) place(el, SX[i] / dpr + 9, SY[i] / dpr - 9);
    });
  };

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let seen = false;
  let running = false;
  let paused = motion.matches;
  let clock = paused ? REST : 0;
  let last = 0;
  let shown = 0;

  const tick = (now: number) => {
    if (!running) return;
    requestAnimationFrame(tick);
    if (now - shown < FRAME_MS) return;
    const step = Math.min(now - (last || now), 100) / 1000;
    last = now;
    shown = now;
    if (clock + step >= LOOP) theme();
    clock = (clock + step) % LOOP;
    draw(clock);
  };
  const follow = () => {
    const go = seen && !document.hidden && !paused;
    if (go === running) return;
    running = go;
    last = 0;
    if (go) requestAnimationFrame(tick);
  };
  const redraw = () => {
    theme();
    size();
    marks = { hub: screenOf("agent", 2.3), task: screenOf("task", 5.0) };
    draw(clock);
  };

  const button = () => {
    turn.setAttribute("aria-label", (paused ? turn.dataset.play : turn.dataset.pause) ?? "");
    turn.querySelector("[data-playing]")?.classList.toggle("hidden", paused);
    turn.querySelector("[data-stopped]")?.classList.toggle("hidden", !paused);
  };
  film.classList.add("tb-live");
  button();
  redraw();
  new ResizeObserver(redraw).observe(graph);
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", redraw);
  new IntersectionObserver(
    ([entry]) => {
      seen = entry.isIntersecting;
      follow();
    },
    { threshold: 0.25 },
  ).observe(film);
  document.addEventListener("visibilitychange", follow);
  motion.addEventListener("change", () => {
    paused = motion.matches;
    if (paused) clock = REST;
    button();
    redraw();
    follow();
  });
  turn.addEventListener("click", () => {
    paused = !paused;
    button();
    follow();
  });
};
