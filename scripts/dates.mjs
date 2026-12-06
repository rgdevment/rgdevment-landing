const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const MONTHS = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

export function isCalendarDate(value) {
  if (typeof value !== "string") return false;
  const match = value.match(ISO_DATE);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function toIsoDate(value) {
  if (typeof value !== "string") return null;
  const head = value.trim().slice(0, 10);
  return isCalendarDate(head) ? head : null;
}

export function parsePolicyUpdated(raw) {
  if (typeof raw !== "string") return null;
  const line = raw.match(/\*\*Last updated:\*\*\s*([^\r\n]+)/i)?.[1]?.trim();
  if (!line) return null;
  const iso = line.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (iso) return isCalendarDate(iso[1]) ? iso[1] : null;
  const mdy = line.match(/\b([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})\b/);
  if (mdy && MONTHS[mdy[1].toLowerCase()]) {
    const candidate = `${mdy[3]}-${MONTHS[mdy[1].toLowerCase()]}-${mdy[2].padStart(2, "0")}`;
    return isCalendarDate(candidate) ? candidate : null;
  }
  const dmy = line.match(/\b(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\b/);
  if (dmy && MONTHS[dmy[2].toLowerCase()]) {
    const candidate = `${dmy[3]}-${MONTHS[dmy[2].toLowerCase()]}-${dmy[1].padStart(2, "0")}`;
    return isCalendarDate(candidate) ? candidate : null;
  }
  return null;
}
