import fs from "fs/promises";
import path from "path";
import {
  DEFAULT_PROGRAM_DATES,
  type ProgramDates,
  type ProgramDatesMap,
  type ProgramKey,
} from "./program-date-utils";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "program-dates.json");

export async function getProgramDates(): Promise<ProgramDatesMap> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<ProgramDatesMap>;
    return {
      laxmiMaxxing: { ...DEFAULT_PROGRAM_DATES.laxmiMaxxing, ...parsed.laxmiMaxxing },
      hbrLive: { ...DEFAULT_PROGRAM_DATES.hbrLive, ...parsed.hbrLive },
    };
  } catch {
    return DEFAULT_PROGRAM_DATES;
  }
}

export async function saveProgramDates(
  program: ProgramKey,
  dates: ProgramDates
): Promise<ProgramDatesMap> {
  const current = await getProgramDates();
  const next: ProgramDatesMap = {
    ...current,
    [program]: {
      eventDate: dates.eventDate,
      registrationCloseDate: dates.registrationCloseDate,
    },
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}
