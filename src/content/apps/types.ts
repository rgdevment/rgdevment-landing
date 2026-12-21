import type { Locale } from "../../site";

export type JourneyStep = {
  label: string;
  body: string;
  shows: ["todo" | "done" | "note" | "archived" | "search" | "found", string][];
};

export type Proof = {
  /// What the button that unfolds the files says.
  more: string;
  title: string;
  lede: string;
  doc: { name: string; body: string };
  tree: { title: string; body: string; note: string };
  log: { name: string; body: string; note: string };
  editors: string;
  share: { line: string; link: string; url: string };
};

export type Assistant = {
  title: string;
  lede: string;
  settings: string;
  other: string;
  can: { title: string; items: string[] };
  never: { title: string; items: string[] };
  door: string;
  listed: string;
  more: string;
  page: string;
};

export type Screen = {
  image: string;
  label: string;
  title: string;
  text: string;
  alt: string;
};

export type Film = {
  title: string;
  lede: string;
  label: string;
  play: string;
  pause: string;
};

export type Sharing = {
  title: string;
  lede: string;
  points: { title: string; body: string }[];
  caveat: string;
  home: string;
  site: string;
  papers: [string, string][];
  more: string;
  page: string;
  anchor: string;
};

export type Fixes = {
  title: string;
  lede: string;
  said: { problem: string; fix: string };
  rows: { who: string; problem: string; fix: string }[];
};

export type Day = {
  title: string;
  lede: string;
  steps: { title: string; body: string }[];
  close: string;
};

export type Cost = {
  title: string;
  lede: string;
  less: string;
  rows: { what: string; spends: string; saving: string }[];
  whyTitle: string;
  why: string[];
  caveat: string;
};

export type Words = {
  tagline: string;
  /// Both uses in one line; llms.txt opens with it.
  hybrid?: string;
  /// What the app is, in plain words, for someone who has never heard of it. It takes the place of `problem` on the first screen.
  plain?: string[];
  /// Why it exists, in two lines, where the first screen no longer tells it.
  story?: string;
  /// How to try it, in three steps, right under the screens.
  start?: { title: string; steps: { title: string; body: string }[] };
  category: string;
  /// Concise category label for cross-links and footer disambiguation.
  shortKind: string;
  /// Only where name plus tagline runs past what a result page shows.
  title?: string;
  meta: string;
  problem: string;
  what?: string[];
  groups?: { title: string; points: string[] }[];
  privacy: string;
  /// What its own site's pricing page promises about the data, beside the price.
  data?: { line: string; checks: string[] };
  /// The name it went by before, said where the page opens.
  formerly?: string;
  /// The story behind its name, told beside its mascot.
  mascot?: { title: string; body: string };
  /// Its own site spelling out the words its documents understand, offered beside the docs.
  language?: { url: string; title: string; line: string };
  kinds?: {
    title: string;
    lede: string;
    cards: { title: string; body: string }[];
    spike: { title: string; lede: string; steps: JourneyStep[] };
    more: string;
    page: string;
    anchor: string;
  };
  faq: { q: string; a: string; link?: { label: string; path: string } }[];
  firstRun?: { title: string; body: string; link: string; anchor: string };
  proof?: Proof;
  assistant?: Assistant;
  sharing?: Sharing;
  screens?: Screen[];
  film?: Film;
  fixes?: Fixes;
  day?: Day;
  cost?: Cost;
  keywords?: string[];
};

export type Product = {
  slug: string;
  name: string;
  subCategory: string;
  repo: string;
  licence: string;
  platforms: string[];
  /// The languages its own window speaks, as BCP 47 tags: the folders of `locales/` in its repo.
  languages: string[];
  formerName?: string;
  storeId?: string;
  requires?: { windows: string; macos: string };
  /// OS minimums for JSON-LD softwareRequirements when the page layout does not render `requires`.
  systemRequirements?: { windows: string; macos: string; linux?: Record<Locale, string> };
  signals?: { producthunt?: { url: string; post: string; badge?: boolean }; alternativeto?: string };
  /** The short name winget resolves to this package (its moniker or its name). */
  winget?: string;
  /** The exact winget package id, for `--id <id> -e` and the manifest in winget-pkgs. */
  wingetId?: string;
  cask?: string;
  /** Directories and registries with a page of their own for it. */
  listings?: [string, string][];
  /** Its MCP server: the registry name and, per assistant, the command that connects it. */
  mcp?: { registry: string; connect: { who?: string; command: string }[] };
  shot?: {
    src: string;
    srcEs?: string;
    width: number;
    height: number;
    en: string;
    es: string;
  };
  accent: string;
  accentDark: string;
  icon: string;
  mascot?: string;
  en: Words;
  es: Words;
};
