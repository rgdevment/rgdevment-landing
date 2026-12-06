export interface WikiMetaContext {
  title?: string;
  product?: string;
  section?: string;
}

export function plainText(text: string | null | undefined): string;
export function clip(text: string | null | undefined, max?: number): string;
export function askedOn(body: string | null | undefined, locale?: "en" | "es"): string | null;
export function leadDescription(body: string | null | undefined, locale?: "en" | "es"): string;
export function describe(body: string | null | undefined, locale?: "en" | "es", context?: WikiMetaContext): string;
