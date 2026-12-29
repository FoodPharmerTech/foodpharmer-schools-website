import "server-only";
import { after } from "next/server";
import { site } from "@/config/site";
import { canEmail, sendEmail } from "@/lib/email/send";
import { problemAlert } from "@/lib/email/templates";
import { describeError, isHarmless, problemId } from "@/lib/problem";
import { createAdminClient } from "@/lib/supabase/admin";
import { istIso, todayIST } from "@/lib/training";
import { isEmail } from "@/lib/validate";

/**
 * Emails Food Pharmer when something breaks on the live site: each problem
 * once a day at most, and only a few emails a day, because login codes share
 * the same daily email allowance. Everything is also in Vercel's logs.
 */

const DAILY_LIMIT = { alert: 10, "alert-browser": 3 };
type Kind = keyof typeof DAILY_LIMIT;

export type Problem = {
  /** Which part of the site, e.g. "registerSchool". */
  where: string;
  error: unknown;
  page?: string;
  /** The code shown on the visitor's error page. */
  code?: string;
  kind?: Kind;
};

/** ALERT_EMAILS (comma-separated), or the public contact address. */
function alertEmails() {
  const set = (process.env.ALERT_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(isEmail);
  return set.length ? set : site.contactEmail ? [site.contactEmail] : [];
}

/** Logs a problem and emails the team, without keeping the visitor waiting. */
export function reportProblem(where: string, error: unknown) {
  console.error(`[${where}]`, error);
  const send = () => sendAlert({ where, error });
  try {
    after(send);
  } catch {
    // Not inside a request.
    void send();
  }
}

/** Never throws. */
export async function sendAlert(problem: Problem) {
  try {
    const { where, error, page, code, kind = "alert" } = problem;
    const to = alertEmails();
    if (isHarmless(error) || !canEmail(to)) return;
    const what = describeError(error);
    if (!(await firstToday(kind, problemId(where, what)))) return;
    await sendEmail(
      to,
      problemAlert({ where, what, page, code, at: new Date().toISOString() }),
      kind,
    );
  } catch (e) {
    console.error("[alerts]", e);
  }
}

/** Notes the problem in email_log; false if already sent, or over the limit. */
async function firstToday(kind: Kind, id: string) {
  const today = todayIST();
  try {
    const db = createAdminClient();
    const { count, error } = await db
      .from("email_log")
      .select("key", { count: "exact", head: true })
      .eq("kind", kind)
      .gte("created_at", istIso(today, "00:00")!);
    if (error) throw error;
    if ((count ?? 0) >= DAILY_LIMIT[kind]) return false;
    const added = await db
      .from("email_log")
      .insert({ key: `${kind}:${today}:${id}`, kind });
    if (added.error?.code === "23505") return false;
    if (added.error) throw added.error;
    return true;
  } catch (e) {
    console.error("[alerts] couldn't use the email log", e);
    return databaseDownAlert();
  }
}

let lastWithoutDatabase = 0;

/** With the database down there is no log: at most one an hour per server. */
function databaseDownAlert() {
  if (Date.now() - lastWithoutDatabase < 3_600_000) return false;
  lastWithoutDatabase = Date.now();
  return true;
}
