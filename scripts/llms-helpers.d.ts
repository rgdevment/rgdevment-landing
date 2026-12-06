export function normalizeOwnHttps(text: string): string;
export function absolutizeMarkdownLinks(
  markdown: string,
  rewriteUrl: (url: string) => string,
  domain: string,
): string;
export function cleanMarkdownForLlms(markdown: string, options?: { stripLocalImages?: boolean }): string;
export function estimateTokens(text: string): number;
export function extractUrlsFromLlms(text: string): string[];
export function findLlmsMarkupIssues(text: string): string[];
