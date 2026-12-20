import { NextRequest, NextResponse } from "next/server";
import { backend, bearer, cookiesFor } from "@/lib/server/backend";
import {
  appleCookie,
  appleFlowCookie,
  readAppleFlow,
} from "@/lib/server/apple-flow";
import type { AuthResult } from "@/lib/contracts";

export async function GET(request: NextRequest): Promise<Response> {
  const flow = readAppleFlow(request.cookies.get(appleCookie)?.value);
  const origin = process.env.APP_ORIGIN || "http://localhost:3000";
  const target = new URL(
    flow?.confirmation ? "/eliminar-cuenta" : "/login",
    origin,
  );
  if (!flow?.confirmation && flow) target.searchParams.set("next", flow.next);
  const ticket = request.nextUrl.searchParams.get("apple_ticket");
  const state = request.nextUrl.searchParams.get("apple_error");
  if (!flow || !ticket || state) {
    target.searchParams.set(
      "apple",
      state === "cancelled" ? "cancelled" : "failed",
    );
    return appleFlowCookie(NextResponse.redirect(target));
  }

  const deleting = Boolean(flow.confirmation);
  const response = await backend(deleting ? "me/account/apple" : "auth/apple", {
    method: deleting ? "DELETE" : "POST",
    headers: {
      "Content-Type": "application/json",
      ...(deleting ? bearer(request) : {}),
    },
    body: JSON.stringify({
      ticket,
      verifier: flow.verifier,
      confirmation: flow.confirmation,
    }),
  });
  if (!response.ok) {
    target.searchParams.set(
      "apple",
      response.status === 409 ? "conflict" : "failed",
    );
    return appleFlowCookie(NextResponse.redirect(target));
  }
  if (deleting) {
    target.searchParams.set("apple", "deleted");
    return cookiesFor(appleFlowCookie(NextResponse.redirect(target)));
  }
  const session = (await response.json()) as AuthResult;
  const result = NextResponse.redirect(new URL(flow.next, origin));
  return cookiesFor(appleFlowCookie(result), session);
}
