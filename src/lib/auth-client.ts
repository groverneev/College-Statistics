import { createAuthClient } from "better-auth/react";

const authClient = createAuthClient();

export const { signIn, signOut } = authClient;

/** Better Auth's own hook. It calls /api/auth/get-session on mount, so only SessionProvider uses it. */
export const useAuthSession = authClient.useSession;

export type Session = typeof authClient.$Infer.Session;
