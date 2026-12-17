import { emailOTPClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient({ plugins: [emailOTPClient()] });

export const { signIn, signOut, emailOtp } = authClient;

/** Better Auth's own hook. It calls /api/auth/get-session on mount, so only SessionProvider uses it. */
export const useAuthSession = authClient.useSession;

export type Session = typeof authClient.$Infer.Session;
