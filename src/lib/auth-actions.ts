/**
 * Readable marker set next to the httpOnly session cookie by the auth route handler, so the
 * browser can skip the get-session request for visitors who never signed in.
 */
export const SIGNED_IN_COOKIE = "cs_signed_in";

export async function signInWithGoogle() {
  const { signIn } = await import("./auth-client");
  return signIn.social({ provider: "google", callbackURL: window.location.pathname });
}

export async function signOut() {
  const client = await import("./auth-client");
  return client.signOut();
}
