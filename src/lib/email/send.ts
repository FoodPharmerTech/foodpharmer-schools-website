import "server-only";
import { site } from "@/config/site";
import type { Email } from "@/lib/email/layout";
import { createAdminClient } from "@/lib/supabase/admin";
import { isEmail } from "@/lib/validate";

/**
 * Sends email through Brevo. Needs BREVO_API_KEY and EMAIL_FROM.
 *
 * Nothing here ever throws: a booking must go through even when email is
 * down or not set up. Only the live site emails schools. Anywhere else
 * (your computer, preview links) every email goes to EMAIL_TEST_TO, or
 * nowhere if that is empty, because those copies can hold real schools' data.
 */

export type SendResult =
  | "sent" // Brevo accepted it
  | "skipped" // not set up, or nobody to send to
  | "failed" // refused: nothing was sent
  | "unknown"; // no answer in time: it may have been sent

const isLive = () => process.env.VERCEL_ENV === "production";

const BREVO = "https://api.brevo.com/v3/smtp/email";
/** Tests can point at a pretend Brevo on this computer; never the live site. */
const endpoint = () => (!isLive() && process.env.BREVO_TEST_URL) || BREVO;

export function emailConfigured() {
  return Boolean(
    process.env.BREVO_API_KEY && isEmail(process.env.EMAIL_FROM ?? ""),
  );
}

/** Made-up addresses (the demo school uses one) would only bounce. */
const isMadeUp = (email: string) =>
  /[@.](example\.(com|org|net)|example|test|invalid|localhost)$/i.test(email);

/** Where an email for these people really goes. */
function deliverTo(to: string[]) {
  const people = [...new Set(to.map((e) => e.trim().toLowerCase()))].filter(
    (e) => isEmail(e),
  );
  if (isLive()) return people.filter((e) => !isMadeUp(e));
  const test = (process.env.EMAIL_TEST_TO ?? "").trim();
  return people.length && isEmail(test) ? [test] : [];
}

/** True when an email to these people would really be sent. */
export const canEmail = (to: string[]) =>
  emailConfigured() && deliverTo(to).length > 0;

export async function sendEmail(
  to: string[],
  email: Email,
  kind: string,
): Promise<SendResult> {
  if (!canEmail(to)) return "skipped";
  const body = JSON.stringify({
    sender: { name: "Food Pharmer", email: process.env.EMAIL_FROM },
    ...(site.contactEmail ? { replyTo: { email: site.contactEmail } } : {}),
    // One copy each, so people never see each other's address (PRD D22).
    messageVersions: deliverTo(to).map((e) => ({ to: [{ email: e }] })),
    subject: email.subject,
    htmlContent: email.html,
    textContent: email.text,
    tags: [kind],
  });
  try {
    for (let attempt = 1; ; attempt++) {
      const res = await fetch(endpoint(), {
        method: "POST",
        headers: {
          "api-key": process.env.BREVO_API_KEY!,
          "content-type": "application/json",
          accept: "application/json",
        },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
      });
      if (res.ok) return "sent";
      console.error(
        `[email] ${kind}: Brevo said ${res.status}`,
        await reason(res),
      );
      if (attempt === 2 || res.status !== 429) return "failed";
      await new Promise((r) => setTimeout(r, 1_000));
    }
  } catch (e) {
    const timedOut = e instanceof Error && e.name === "TimeoutError";
    console.error(`[email] ${kind}: ${timedOut ? "no answer" : "failed"}`, e);
    return timedOut ? "unknown" : "failed";
  }
}

/** Brevo's error code only: its message can repeat people's addresses. */
async function reason(res: Response) {
  const body = (await res.json().catch(() => null)) as { code?: string } | null;
  return body?.code ?? "";
}

/**
 * Sends an email that must go out only once, however often this runs. `key`
 * names it (see migration 0009). Returns "already" if it went out before.
 */
export async function sendOnce(
  key: string,
  schoolId: string,
  to: string[],
  email: Email,
  kind: string,
): Promise<SendResult | "already"> {
  if (!canEmail(to)) return "skipped";
  const db = createAdminClient();
  const { error } = await db
    .from("email_log")
    .insert({ key, kind, school_id: schoolId });
  if (error?.code === "23505") return "already";
  if (error) {
    console.error(`[email] ${kind}: couldn't write the log`, error);
    return "failed";
  }
  const result = await sendEmail(to, email, kind);
  // Refused: let a later run try again. "unknown" stays, to never send twice.
  if (result === "failed" || result === "skipped")
    await db.from("email_log").delete().eq("key", key);
  return result;
}
