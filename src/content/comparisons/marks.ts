export type Mark = "yes" | "part" | "no" | "soon";

export type Cell = { mark: Mark; note?: string };

export type Row = { label: string; cells: Cell[]; own?: string };

export type Words = {
  title: string;
  heading: string;
  short: string;
  meta: string;
  lede: string;
  only: string;
  checked: string;
  marks: Record<Mark, string>;
  rows: Row[];
  /// A second table, with its own rivals, for tools that answer a different need than the first.
  memory?: { title: string; lede: string; checked: string; rows: Row[] };
  stronger: {
    title: string;
    lede: string;
    groups: { title?: string; label?: string; items: { name: string; text: string; facts?: string[] }[] }[];
  };
  agent?: { title: string; body: string[]; link: { label: string; url: string } };
  faq?: { title: string; items: { q: string; a: string }[] };
  sources: string;
  back: string;
};

/// The first rival is always the product itself, and every row gives one cell per rival in that order.
export type Comparison = {
  updated: string;
  rivals: { name: string; url: string }[];
  sources: [string, string[]][];
  /// The rivals of the second table, the product first again, and the day its rows were checked.
  memory?: { updated: string; rivals: { name: string; url: string }[] };
  en: Words;
  es: Words;
};

export const yes = (note?: string): Cell => ({ mark: "yes", note });
export const part = (note?: string): Cell => ({ mark: "part", note });
export const no = (note?: string): Cell => ({ mark: "no", note });
export const soon = (note?: string): Cell => ({ mark: "soon", note });
