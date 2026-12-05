export const LIFT = "text-[var(--lift)]";
export const EYEBROW = `${LIFT} text-[13px] font-semibold uppercase tracking-[0.08em]`;
export const TITLE = "text-[clamp(1.875rem,4.4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-fg text-balance";
export const LEDE = "max-w-2xl text-lg text-body";
export const BLOCK = "shell mt-24 sm:mt-36";
export const PANEL = "rounded-3xl border border-line bg-surface";
export const TINT = "bg-[rgb(var(--tint))]";
export const PILL = `${TINT} ${LIFT} whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold`;
export const FLOAT = "rounded-2xl border border-line bg-surface p-4 text-[13.5px] shadow-[var(--lift-shadow)]";
export const FLOAT_LABEL = "mb-2 flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.06em] text-muted";
export const FLOAT_ICON = `grid h-[22px] w-[22px] place-items-center rounded-[7px] ${TINT} ${LIFT}`;
export const FIELD = "flex min-w-0 items-center gap-2 overflow-hidden rounded-xl border border-line bg-canvas px-3 py-2 text-fg";
export const ROW = "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-line bg-surface px-3 py-2 text-fg [overflow-wrap:anywhere]";
export const KIND = "shrink-0 rounded-md bg-sunken px-[7px] py-[3px] text-[10.5px] font-bold uppercase tracking-[0.08em] text-muted";
export const TO = "ml-auto flex items-center gap-1.5 whitespace-nowrap font-semibold text-fg";
export const KEYCAP = "inline-grid h-[34px] min-w-[34px] place-items-center rounded-[9px] border border-b-[3px] border-line bg-surface px-2 text-sm font-semibold text-fg";
export const WIDGET = "mb-3.5 grid min-h-[140px] content-center gap-2 rounded-2xl bg-sunken p-4 text-[13.5px]";
export const CODE = "flex items-center gap-3 rounded-2xl border border-line bg-sunken px-4 py-3 font-mono text-[13.5px] text-fg";
export const CODE_TEXT = "min-w-0 flex-1 overflow-x-auto whitespace-nowrap";

/// A browser in a drawing: a neutral globe on a tint, so no browser's own logo is copied.
export const HUE = {
  blue: "bg-[#3d7bff]",
  orange: "bg-[#e0662c]",
  red: "bg-[#d6393d]",
} as const;
