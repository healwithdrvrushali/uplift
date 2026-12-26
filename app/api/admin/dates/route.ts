import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getProgramDates, saveProgramDates } from "@/lib/program-dates";
import { PROGRAM_KEYS, type ProgramKey } from "@/lib/program-date-utils";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getProgramDates(), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    program?: unknown;
    eventDate?: unknown;
    registrationCloseDate?: unknown;
    eventTiming?: unknown;
    eventLocation?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const program = body.program as ProgramKey;
  if (!program || !PROGRAM_KEYS.includes(program)) {
    return NextResponse.json({ error: "Unknown program" }, { status: 400 });
  }

  const eventDate = typeof body.eventDate === "string" ? body.eventDate.trim() : "";
  const registrationCloseDate =
    typeof body.registrationCloseDate === "string" ? body.registrationCloseDate.trim() : "";
  const eventTiming = typeof body.eventTiming === "string" ? body.eventTiming.trim() : "";
  const eventLocation = typeof body.eventLocation === "string" ? body.eventLocation.trim() : "";

  if (!DATE_PATTERN.test(eventDate) || !DATE_PATTERN.test(registrationCloseDate)) {
    return NextResponse.json(
      { error: "Please choose both the event date and the registration close date." },
      { status: 400 }
    );
  }

  if (program === "hbrLive" && (!eventTiming || !eventLocation)) {
    return NextResponse.json(
      { error: "Please enter both the event timing and the event location." },
      { status: 400 }
    );
  }

  const saved = await saveProgramDates(program, {
    eventDate,
    registrationCloseDate,
    eventTiming,
    eventLocation,
  });
  return NextResponse.json(saved, { headers: { "Cache-Control": "no-store" } });
}
