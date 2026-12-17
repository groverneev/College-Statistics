import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins/email-otp";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import { accounts, sessions, users, verifications } from "@/db/schema";
import { sendSignInCode } from "@/lib/email";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: users, account: accounts, session: sessions, verification: verifications },
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 10 * 60,
      storeOTP: "hashed",
      sendVerificationOTP: ({ email, otp }) => sendSignInCode(email, otp),
    }),
    nextCookies(),
  ],
});

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));
