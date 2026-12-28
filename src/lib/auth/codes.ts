import "server-only";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { canEmail, sendEmail } from "@/lib/email/send";
import { codeEmail } from "@/lib/email/templates";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * 6-digit codes sent by email (Brevo) to confirm an email address (sign-up)
 * or to log in. Only a hash of each code is stored.
 *
 * WhatsApp comes later (PRD Q12). Then `to` becomes the mobile number again
 * and `deliver` sends the WhatsApp message.
 *
 * On your own computer without email set up, the code is shown on screen in
 * "test mode". The live site refuses to pretend: it says codes can't be sent.
 */

export type CodePurpose = "signup" | "login";

const VALID_MINUTES = 10;
const MAX_TRIES = 5;
const RESEND_SECONDS = 60;
const MAX_PER_HOUR = 5;

const hash = (code: string) => createHash("sha256").update(code).digest("hex");

/** True when the code is shown on screen instead of sent (local testing). */
const inTestMode = (to: string) =>
  !canEmail([to]) && process.env.NODE_ENV !== "production";

/** True once the code is on its way (or may be: Brevo was slow to answer). */
async function deliver(to: string, code: string, purpose: CodePurpose) {
  const result = await sendEmail(
    [to],
    codeEmail({ code, purpose, minutes: VALID_MINUTES }),
    `code-${purpose}`,
  );
  return result === "sent" || result === "unknown";
}

export type SendResult =
  { ok: true; testCode?: string } | { ok: false; error: string };

/**
 * Makes and sends a code. Limits are per address, so nobody's inbox can be
 * flooded. The table's `phone` column holds whatever the code was sent to.
 */
export async function sendCode(
  to: string,
  purpose: CodePurpose,
): Promise<SendResult> {
  const db = createAdminClient();
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const { data: recent, error } = await db
    .from("phone_codes")
    .select("created_at")
    .eq("phone", to)
    .gte("created_at", hourAgo)
    .order("created_at", { ascending: false });
  if (error) throw error;

  const last = recent[0] && new Date(recent[0].created_at).getTime();
  if (last && Date.now() - last < RESEND_SECONDS * 1000) {
    return {
      ok: false,
      error: "We just sent a code. Please wait a minute before asking again.",
    };
  }
  if (recent.length >= MAX_PER_HOUR) {
    return {
      ok: false,
      error: "Too many codes asked for. Please try again in an hour.",
    };
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const testMode = inTestMode(to);
  if (!testMode && !(await deliver(to, code, purpose))) {
    return {
      ok: false,
      error:
        "We can't send codes by email right now. Please try again later, or contact us.",
    };
  }

  const { error: insertError } = await db.from("phone_codes").insert({
    phone: to,
    purpose,
    code_hash: hash(code),
    expires_at: new Date(Date.now() + VALID_MINUTES * 60_000).toISOString(),
  });
  if (insertError) throw insertError;
  return testMode ? { ok: true, testCode: code } : { ok: true };
}

/** Checks a code. Each code works once, and only for 10 minutes. */
export async function checkCode(
  to: string,
  purpose: CodePurpose,
  code: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = createAdminClient();
  const { data: row, error } = await db
    .from("phone_codes")
    .select("id, code_hash, attempts, expires_at, used_at")
    .eq("phone", to)
    .eq("purpose", purpose)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;

  const expired =
    !row || row.used_at || new Date(row.expires_at).getTime() < Date.now();
  if (expired || row.attempts >= MAX_TRIES) {
    return {
      ok: false,
      error: "This code has expired. Please ask for a new one.",
    };
  }

  const right = timingSafeEqual(
    Buffer.from(row.code_hash),
    Buffer.from(hash(code)),
  );
  await db
    .from("phone_codes")
    .update(
      right
        ? { used_at: new Date().toISOString(), attempts: row.attempts + 1 }
        : { attempts: row.attempts + 1 },
    )
    .eq("id", row.id);

  if (!right) {
    const left = MAX_TRIES - row.attempts - 1;
    return {
      ok: false,
      error:
        left > 0
          ? "That code isn't right. Please check it and try again."
          : "That code isn't right, and it can't be used again. Please ask for a new one.",
    };
  }
  return { ok: true };
}
