import { reportProblem } from "@/lib/alerts";
import { isCronRequest } from "@/lib/cron-auth";
import { sendDailyEmails } from "@/lib/email/reminders";

/**
 * Reminders: trainings 1 day before, class days 2 days before. Vercel Cron
 * calls this once a day (vercel.json, in UTC): 04:00 UTC is 9:30 am IST, and
 * on the Hobby plan it can start any time in the following hour. Running it
 * twice doesn't send twice.
 */
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!isCronRequest(request))
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  try {
    const result = await sendDailyEmails();
    console.log("[reminders]", JSON.stringify(result));
    return Response.json({ ok: true, ...result });
  } catch (error) {
    reportProblem("reminders", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
