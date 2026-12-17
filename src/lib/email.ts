import { APIError } from "better-auth/api";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { emailCodeSends } from "@/db/schema";

const FROM = process.env.EMAIL_FROM ?? "College Statistics <login@collegestatistics.org>";
const MAX_CODES_PER_HOUR = 5;

/** Counts this send against the address and refuses once it has had too many codes this hour. */
async function claimSend(email: string) {
  const windowExpired = sql`${emailCodeSends.windowStart} < now() - interval '1 hour'`;
  const [row] = await db
    .insert(emailCodeSends)
    .values({ email, count: 1, windowStart: sql`now()` })
    .onConflictDoUpdate({
      target: emailCodeSends.email,
      set: {
        count: sql`case when ${windowExpired} then 1 else ${emailCodeSends.count} + 1 end`,
        windowStart: sql`case when ${windowExpired} then now() else ${emailCodeSends.windowStart} end`,
      },
    })
    .returning({ count: emailCodeSends.count });

  if (row.count > MAX_CODES_PER_HOUR) {
    throw new APIError("TOO_MANY_REQUESTS", {
      message: "Too many codes sent to this email. Try again in an hour.",
    });
  }
}

export async function sendSignInCode(email: string, code: string) {
  await claimSend(email);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
    console.log(`[dev] Sign-in code for ${email}: ${code}`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: email,
      subject: `${code} is your College Statistics sign-in code`,
      text: `Your sign-in code is ${code}\n\nIt expires in 10 minutes. If you didn't ask for this, you can ignore this email.`,
      html: `<div style="font-family:system-ui,-apple-system,sans-serif;max-width:420px;color:#1f2937">
  <p style="font-size:15px">Your College Statistics sign-in code is</p>
  <p style="font-size:32px;font-weight:700;letter-spacing:6px;margin:16px 0">${code}</p>
  <p style="font-size:13px;color:#6b7280">It expires in 10 minutes. If you didn't ask for this, you can ignore this email.</p>
</div>`,
    }),
  });

  if (!response.ok) {
    console.error("Resend failed", response.status, await response.text());
    throw new APIError("INTERNAL_SERVER_ERROR", {
      message: "We couldn't send the email. Please try again.",
    });
  }
}
