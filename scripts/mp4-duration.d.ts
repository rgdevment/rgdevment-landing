export function parseMp4DurationSeconds(buffer: Buffer | Uint8Array): number | null;
export function formatIsoDuration(seconds: number | null | undefined): string | null;
export function mp4IsoDuration(filePath: string): string | null;
