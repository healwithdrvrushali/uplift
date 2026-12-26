export type ProgramKey = "laxmiMaxxing" | "hbrLive";

export interface ProgramDates {
  eventDate: string;
  registrationCloseDate: string;
  eventTiming?: string;
  eventLocation?: string;
}

export type ProgramDatesMap = Record<ProgramKey, ProgramDates>;

export const PROGRAM_KEYS: ProgramKey[] = ["laxmiMaxxing", "hbrLive"];

export const PROGRAM_NAMES: Record<ProgramKey, string> = {
  laxmiMaxxing: "Laxmi Maxxing",
  hbrLive: "HBR Live",
};

export const DEFAULT_PROGRAM_DATES: ProgramDatesMap = {
  laxmiMaxxing: {
    eventDate: "2027-02-01",
    registrationCloseDate: "2027-01-20",
  },
  hbrLive: {
    eventDate: "2027-01-08",
    registrationCloseDate: "",
    eventTiming: "9:30 AM – 5:00 PM",
    eventLocation: "The Surya Hotel, New Delhi",
  },
};

/** Formats an ISO date (YYYY-MM-DD) as e.g. "21 January 2027". */
export function formatDateLong(isoDate: string): string {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";

  const day = date.getDate();
  const month = date.toLocaleString("en-IN", { month: "long" });
  return `${day} ${month} ${date.getFullYear()}`;
}

/** Formats an ISO date (YYYY-MM-DD) as e.g. "21st January 2027". */
export function formatDayMonth(isoDate: string): string {
  if (!isoDate) return "";
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";

  const day = date.getDate();
  const month = date.toLocaleString("en-IN", { month: "long" });
  return `${day}${getOrdinalSuffix(day)} ${month} ${date.getFullYear()}`;
}

function getOrdinalSuffix(day: number): string {
  const suffixes = ["th", "st", "nd", "rd"];
  const remainder = day % 100;
  return suffixes[(remainder - 20) % 10] || suffixes[remainder] || suffixes[0];
}
