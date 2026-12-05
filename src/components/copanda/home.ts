export const LIFT = "text-[var(--lift)]";
export const EYEBROW = `${LIFT} text-[13px] font-semibold uppercase tracking-[0.08em]`;
export const TITLE = "text-[clamp(1.875rem,4.4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-fg text-balance";
export const LEDE = "max-w-2xl text-lg text-body";
export const BLOCK = "shell mt-24 sm:mt-36";
export const PANEL = "rounded-3xl border border-line bg-surface";
export const TINT = "bg-[rgb(var(--tint))]";
export const PILL = `${TINT} ${LIFT} whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold`;
export const FIELD = "flex min-w-0 items-center gap-2 rounded-xl border border-line bg-canvas px-3 py-2 text-fg";
export const ROW = "flex min-w-0 items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2 text-fg";
export const KIND = `${LIFT} kind-tag text-[11.5px] font-bold`;
export const GO = "inline-flex items-center gap-1.5 text-sm font-semibold text-fg hover:underline";
// Keys and kind tags are styled in CopandaHome, so these names add no utility to the CSS the four sites share.
export const KBD = "key";
