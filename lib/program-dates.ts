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

// Small remote JSON store so dates can be saved even when the host filesystem
// is read-only (e.g. serverless deployments). The local file stays as fallback.
const REMOTE_URL =
  process.env.PROGRAM_DATES_URL ||
  "https://textdb.dev/api/data/laxmi_maxxing_program_dates_vrushali_2027";

function normalize(raw: unknown): ProgramDatesMap {
  const parsed = (typeof raw === "string" ? safeParse(raw) : raw) as
    | Partial<ProgramDatesMap>
    | null;
  const laxmi: Partial<ProgramDates> = parsed?.laxmiMaxxing ?? {};
  const hbr: Partial<ProgramDates> = parsed?.hbrLive ?? {};
  return {
    laxmiMaxxing: {
      eventDate:
        typeof laxmi.eventDate === "string"
          ? laxmi.eventDate
          : DEFAULT_PROGRAM_DATES.laxmiMaxxing.eventDate,
      registrationCloseDate:
        typeof laxmi.registrationCloseDate === "string"
          ? laxmi.registrationCloseDate
          : DEFAULT_PROGRAM_DATES.laxmiMaxxing.registrationCloseDate,
    },
    hbrLive: {
      eventDate:
        (typeof hbr.eventDate === "string" && hbr.eventDate) ||
        DEFAULT_PROGRAM_DATES.hbrLive.eventDate,
      registrationCloseDate:
        typeof hbr.registrationCloseDate === "string" ? hbr.registrationCloseDate : "",
      eventTiming:
        (typeof hbr.eventTiming === "string" && hbr.eventTiming) ||
        DEFAULT_PROGRAM_DATES.hbrLive.eventTiming ||
        "",
      eventLocation:
        (typeof hbr.eventLocation === "string" && hbr.eventLocation) ||
        DEFAULT_PROGRAM_DATES.hbrLive.eventLocation ||
        "",
    },
  };
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function readRemote(): Promise<ProgramDatesMap | null> {
  try {
    const response = await fetch(`${REMOTE_URL}?_=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) return null;
    return normalize(await response.json());
  } catch {
    return null;
  }
}

async function readLocal(): Promise<ProgramDatesMap | null> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return normalize(JSON.parse(raw));
  } catch {
    return null;
  }
}

async function writeRemote(dates: ProgramDatesMap): Promise<boolean> {
  try {
    const response = await fetch(REMOTE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dates),
      cache: "no-store",
    });
    return response.ok;
  } catch {
    return false;
  }
}

async function writeLocal(dates: ProgramDatesMap): Promise<boolean> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, `${JSON.stringify(dates, null, 2)}\n`, "utf8");
    return true;
  } catch {
    return false;
  }
}

export async function getProgramDates(): Promise<ProgramDatesMap> {
  const remote = await readRemote();
  if (remote) return remote;
  const local = await readLocal();
  if (local) return local;
  return DEFAULT_PROGRAM_DATES;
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
      eventTiming: dates.eventTiming ?? "",
      eventLocation: dates.eventLocation ?? "",
    },
  };

  const savedRemote = await writeRemote(next);
  if (!savedRemote) {
    const savedLocal = await writeLocal(next);
    if (!savedLocal) throw new Error("Could not store the program dates");
  } else {
    // Best-effort mirror to the local file for local development.
    await writeLocal(next);
  }

  return next;
}
