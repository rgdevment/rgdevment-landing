export const SECTION = "shell mt-24 sm:mt-32";
export const SECTION_NEAR = "shell mt-16";
export const TILE = "grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sunken text-fg";
export const GO = "inline-flex items-center gap-1.5 font-medium text-fg hover:underline";
export const GO_ARROW = "ml-auto h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5";
export const UNDERLINED = "underline decoration-muted underline-offset-4 transition hover:text-fg";
export const QUIET = `inline-block py-1 ${UNDERLINED}`;
export const ICON_SHADOW = "rounded-[1.4rem] shadow-[0_18px_40px_-16px_rgb(0_0_0/0.5)]";

export function glow(accent: string): string {
  return `--accent: ${accent}`;
}
