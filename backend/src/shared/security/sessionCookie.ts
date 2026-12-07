import type { CookieOptions, Request, Response } from "express";

import { env } from "@/config/env";

export const SESSION_COOKIE = "session";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // match the 7d above

const baseOptions: CookieOptions = {
  httpOnly: true, // page JavaScript can't read it
  sameSite: "lax",
  secure: env.NODE_ENV === "production", // HTTPS only in production
  path: "/api",
};

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE, token, {
    ...baseOptions,
    maxAge: SESSION_MAX_AGE_MS,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE, baseOptions);
}

export function readSessionCookie(req: Request): string | undefined {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  const value = cookies?.[SESSION_COOKIE];
  return typeof value === "string" ? value : undefined;
}
