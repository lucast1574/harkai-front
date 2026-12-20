import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { NextResponse } from "next/server";

const cookiePath = "/api/session/apple";
export const appleCookie = "harkai_apple_flow";

export type AppleFlow = {
  verifier: string;
  next: string;
  confirmation?: string;
};

export function safeLoginTarget(value: unknown): string {
  return typeof value === "string" &&
    /^\/(?:distritos(?:\/[-a-z0-9]+)?|incidents\/[a-f0-9]{24}|dashboard(?:\/[-a-z0-9]+)*)(?:#[a-z0-9-]+)?$/.test(
      value,
    )
    ? value
    : "/dashboard/profile";
}

export function newAppleProof(): { verifier: string; challenge: string } {
  const verifier = randomBytes(32).toString("base64url");
  return {
    verifier,
    challenge: createHash("sha256").update(verifier).digest("base64url"),
  };
}

export function readAppleFlow(raw?: string): AppleFlow | undefined {
  if (!raw || raw.length > 1536) return;
  try {
    const value = JSON.parse(Buffer.from(raw, "base64url").toString());
    if (
      typeof value.verifier === "string" &&
      /^[A-Za-z0-9_-]{43}$/.test(value.verifier)
    ) {
      return {
        verifier: value.verifier,
        next: safeLoginTarget(value.next),
        confirmation:
          typeof value.confirmation === "string"
            ? value.confirmation
            : undefined,
      };
    }
  } catch {
    return;
  }
}

export function appleFlowCookie(
  response: NextResponse,
  flow?: AppleFlow,
): NextResponse {
  const value = flow
    ? Buffer.from(JSON.stringify(flow)).toString("base64url")
    : "";
  response.cookies.set(appleCookie, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: cookiePath,
    maxAge: flow ? 600 : 0,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
