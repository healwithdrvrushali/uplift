import { createHmac, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "lm_admin_session";

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "DrVrushali@703";
}

function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return timingSafeEqual(bufferA, bufferB);
}

export function verifyAdminPassword(input: string): boolean {
  return safeEqual(input, getAdminPassword());
}

export function getAdminSessionToken(): string {
  return createHmac("sha256", getAdminPassword())
    .update("laxmi-maxxing-admin-session")
    .digest("hex");
}

export function isAdminAuthenticated(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  return safeEqual(token, getAdminSessionToken());
}
