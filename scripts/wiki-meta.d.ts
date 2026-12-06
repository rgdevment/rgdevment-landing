export interface WikiMetaContext {
  title?: string;
  product?: string;
  section?: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export function plainText(text: string | null | undefined): string;
export function clip(text: string | null | undefined, max?: number): string;
export function extractFaq(body: string | null | undefined): FaqItem[];
export function askedOn(body: string | null | undefined, locale?: "en" | "es"): string | null;
export function leadDescription(body: string | null | undefined, locale?: "en" | "es"): string;
export function describe(body: string | null | undefined, locale?: "en" | "es", context?: WikiMetaContext): string;
