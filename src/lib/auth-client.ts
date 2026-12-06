import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient();

export const { signIn, signOut } = authClient;

/** Better Auth's own hook. It calls /api/auth/get-session on mount, so only SessionProvider uses it. */
export const useAuthSession = authClient.useSession;

export type Session = typeof authClient.$Infer.Session;

/**
 * Readable marker set next to the httpOnly session cookie by the auth route handler, so the
 * browser can skip the get-session request for visitors who never signed in.
 */
export const SIGNED_IN_COOKIE = "cs_signed_in";

export function signInWithGoogle() {
  return signIn.social({ provider: "google", callbackURL: window.location.pathname });
}
