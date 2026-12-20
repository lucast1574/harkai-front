import { NextRequest, NextResponse } from "next/server";
import { allowedOrigin, backend, bearer } from "@/lib/server/backend";
import {
  appleFlowCookie,
  newAppleProof,
  safeLoginTarget,
} from "@/lib/server/apple-flow";
import { limitedBody } from "@/lib/server/body";

export async function POST(request: NextRequest): Promise<Response> {
  if (!allowedOrigin(request)) return new Response(null, { status: 403 });

  let input: { next?: string; confirmation?: string };
  try {
    input = JSON.parse(
      new TextDecoder().decode(await limitedBody(request, 1024)),
    );
    if (
      input.confirmation !== undefined &&
      (typeof input.confirmation !== "string" ||
        input.confirmation.length > 254 ||
        !input.confirmation.trim())
    ) {
      return new Response(null, { status: 400 });
    }
  } catch (error) {
    return new Response(null, {
      status: error instanceof RangeError ? 413 : 400,
    });
  }

  const { verifier, challenge } = newAppleProof();
  const response = await backend("auth/apple/start", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(input.confirmation ? bearer(request) : {}),
    },
    body: JSON.stringify({
      client: "web",
      purpose: input.confirmation ? "delete" : "login",
      challenge,
    }),
  });
  if (!response.ok) return new Response(null, { status: response.status });
  const data = (await response.json()) as { url: string };
  const destination = new URL(data.url);
  if (
    destination.origin !== "https://appleid.apple.com" ||
    destination.pathname !== "/auth/authorize"
  )
    return new Response(null, { status: 502 });
  return appleFlowCookie(NextResponse.json({ url: destination.href }), {
    verifier,
    next: safeLoginTarget(input.next),
    confirmation: input.confirmation,
  });
}
