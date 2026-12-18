/**
 * Readable marker set next to the httpOnly session cookie by the auth route handler, so the
 * browser can skip the get-session request for visitors who never signed in.
 */
export const SIGNED_IN_COOKIE = "cs_signed_in";

/** How long an address has to wait between sign-in codes. */
export const RESEND_COOLDOWN_SECONDS = 60;

export async function signInWithGoogle() {
  const { signIn } = await import("./auth-client");
  return signIn.social({ provider: "google", callbackURL: window.location.pathname });
}

/** Returns an error message, or null when the code was sent. */
export async function sendEmailCode(email: string): Promise<string | null> {
  const { emailOtp } = await import("./auth-client");
  const { error } = await emailOtp.sendVerificationOtp({ email, type: "sign-in" });
  return error ? (error.message ?? "Something went wrong. Please try again.") : null;
}

/** Returns an error message, or null when the user is signed in. */
export async function verifyEmailCode(email: string, otp: string): Promise<string | null> {
  const { signIn } = await import("./auth-client");
  const { error } = await signIn.emailOtp({ email, otp });
  if (!error) return null;
  if (error.code === "OTP_EXPIRED") return "That code has expired. Send a new one.";
  if (error.code === "TOO_MANY_ATTEMPTS") return "Too many wrong tries. Send a new code.";
  if (error.code === "INVALID_OTP") return "That code isn't right. Check it and try again.";
  return error.message ?? "Something went wrong. Please try again.";
}

export async function signOut() {
  const client = await import("./auth-client");
  return client.signOut();
}
