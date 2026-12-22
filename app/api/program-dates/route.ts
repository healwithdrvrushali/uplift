import { NextResponse } from "next/server";
import { getProgramDates } from "@/lib/program-dates";

export async function GET() {
  const dates = await getProgramDates();
  return NextResponse.json(dates, {
    headers: { "Cache-Control": "no-store" },
  });
}
