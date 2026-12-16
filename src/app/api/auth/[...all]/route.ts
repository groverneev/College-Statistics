import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { SIGNED_IN_COOKIE } from "@/lib/auth-actions";

const handler = toNextJsHandler(auth);
const SESSION_COOKIE = /^(__Secure-)?better-auth\.session_token=([^;]*)/;
const THIRTY_DAYS = 60 * 60 * 24 * 30;

/**
 * Mirrors the httpOnly session cookie with a readable one (no secret in it) so pages only call
 * get-session for browsers that have signed in.
 */
function withSignedInCookie(route: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    const response = await route(request);
    const sessionCookie = response.headers
      .getSetCookie()
      .map((cookie) => cookie.match(SESSION_COOKIE))
      .find(Boolean);
    if (!sessionCookie) return response;

    const signedIn = sessionCookie[2] !== "" && !/max-age=0/i.test(sessionCookie.input ?? "");
    const headers = new Headers(response.headers);
    headers.append(
      "Set-Cookie",
      signedIn
        ? `${SIGNED_IN_COOKIE}=1; Path=/; Max-Age=${THIRTY_DAYS}; SameSite=Lax; Secure`
        : `${SIGNED_IN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax; Secure`,
    );
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}

export const GET = withSignedInCookie(handler.GET);
export const POST = withSignedInCookie(handler.POST);
