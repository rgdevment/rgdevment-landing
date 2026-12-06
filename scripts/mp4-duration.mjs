import fs from "node:fs";

const MIN_HEADER = 8;
const LARGE_HEADER = 16;

function findBox(buffer, start, end, target) {
  let offset = start;
  while (offset + MIN_HEADER <= end) {
    const rawSize = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    let headerSize = MIN_HEADER;
    let boxSize = rawSize;

    if (rawSize === 1) {
      if (offset + LARGE_HEADER > end) return null;
      const largeSize = buffer.readBigUInt64BE(offset + 8);
      if (largeSize > BigInt(Number.MAX_SAFE_INTEGER)) return null;
      headerSize = LARGE_HEADER;
      boxSize = Number(largeSize);
    } else if (rawSize === 0) {
      boxSize = end - offset;
    }

    if (boxSize < headerSize || offset + boxSize > end) return null;
    if (type === target) {
      return { dataStart: offset + headerSize, boxEnd: offset + boxSize };
    }
    offset += boxSize;
  }
  return null;
}

export function parseMp4DurationSeconds(buffer) {
  if (!Buffer.isBuffer(buffer) && !(buffer instanceof Uint8Array)) return null;
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const moov = findBox(buf, 0, buf.length, "moov");
  if (!moov) return null;
  const mvhd = findBox(buf, moov.dataStart, moov.boxEnd, "mvhd");
  if (!mvhd || mvhd.dataStart >= mvhd.boxEnd) return null;

  const version = buf.readUInt8(mvhd.dataStart);
  let timescale;
  let duration;

  if (version === 0) {
    if (mvhd.dataStart + 20 > mvhd.boxEnd) return null;
    timescale = buf.readUInt32BE(mvhd.dataStart + 12);
    duration = buf.readUInt32BE(mvhd.dataStart + 16);
    if (duration === 0xffffffff) return null;
  } else if (version === 1) {
    if (mvhd.dataStart + 32 > mvhd.boxEnd) return null;
    timescale = buf.readUInt32BE(mvhd.dataStart + 20);
    const rawDuration = buf.readBigUInt64BE(mvhd.dataStart + 24);
    if (rawDuration === 0xffffffffffffffffn) return null;
    duration = Number(rawDuration);
  } else {
    return null;
  }

  if (!timescale || !Number.isFinite(duration) || duration <= 0) return null;
  const seconds = duration / timescale;
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

export function formatIsoDuration(seconds) {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.max(1, Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  let out = "PT";
  if (hours > 0) out += `${hours}H`;
  if (minutes > 0) out += `${minutes}M`;
  if (secs > 0 || (!hours && !minutes)) out += `${secs}S`;
  return out;
}

export function mp4DurationSeconds(filePath) {
  try {
    const buffer = fs.readFileSync(filePath);
    const seconds = parseMp4DurationSeconds(buffer);
    return seconds ? Math.max(1, Math.round(seconds)) : null;
  } catch {
    return null;
  }
}

export function mp4IsoDuration(filePath) {
  try {
    const buffer = fs.readFileSync(filePath);
    return formatIsoDuration(parseMp4DurationSeconds(buffer));
  } catch {
    return null;
  }
}
