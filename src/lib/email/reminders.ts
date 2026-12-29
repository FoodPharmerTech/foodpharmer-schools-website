import "server-only";
import { reportProblem } from "@/lib/alerts";
import { emailDocumentsReady } from "@/lib/email/notify";
import { emailConfigured, sendOnce } from "@/lib/email/send";
import { classDayReminder, trainingReminder } from "@/lib/email/templates";
import { schoolContacts } from "@/lib/school-contacts";
import { classesAndLabel } from "@/lib/classes";
import { createAdminClient } from "@/lib/supabase/admin";
import { addDays, istIso, todayIST } from "@/lib/training";
import { latestTraining } from "@/lib/training-data";

/** Class day reminders go out this many days before, to leave time to print. */
const CLASS_DAY_NOTICE = 2;
/** How long after a training the daily job still sends "documents ready". */
const DOCUMENTS_DAYS = 30;

/**
 * The daily job (dates in IST): reminders for tomorrow's trainings and for
 * class days in 2 days, then any "documents ready" emails still owed. Safe to run again: each
 * email goes out once (sendOnce). One school's problem never stops the rest.
 */
export async function sendDailyEmails(now = new Date()) {
  const counts: Record<string, number> = {};
  if (!emailConfigured()) return { configured: false, counts };
  const run = async (kind: string, fn: () => Promise<string>) => {
    let result = "failed";
    try {
      result = await fn();
    } catch (e) {
      reportProblem(`reminders ${kind}`, e);
    }
    counts[`${kind}:${result}`] = (counts[`${kind}:${result}`] ?? 0) + 1;
  };
  const db = createAdminClient();
  const tomorrow = addDays(todayIST(now), 1);

  const trainings = await db
    .from("training_requests")
    .select("id, school_id, requested_by, confirmed_start, meet_link")
    .eq("status", "confirmed")
    .gte("confirmed_start", istIso(tomorrow, "00:00")!)
    .lt("confirmed_start", istIso(addDays(tomorrow, 1), "00:00")!);
  if (trainings.error) throw trainings.error;
  for (const tr of trainings.data)
    await run("training-reminder", async () => {
      const school = await schoolContacts(tr.school_id, tr.requested_by);
      return sendOnce(
        `training-reminder:${tr.id}:${new Date(tr.confirmed_start).toISOString()}`,
        tr.school_id,
        school.emails,
        trainingReminder({
          school: school.name,
          start: tr.confirmed_start,
          meetLink: tr.meet_link,
        }),
        "training-reminder",
      );
    });

  const days = await db
    .from("class_days")
    .select("id, school_id, class_date, label, classes, source, created_by")
    .eq("status", "scheduled")
    .eq("class_date", addDays(todayIST(now), CLASS_DAY_NOTICE));
  if (days.error) throw days.error;
  for (const day of days.data)
    await run("class-day-reminder", async () => {
      // A school's own days only count once its training is confirmed.
      const training = await latestTraining(day.school_id);
      const status = training?.status ?? "";
      if (day.source !== "team" && !["confirmed", "completed"].includes(status))
        return "skipped";
      const school = await schoolContacts(
        day.school_id,
        training?.requested_by ??
          (day.source === "school" ? day.created_by : null),
      );
      return sendOnce(
        `class-day-reminder:${day.id}:${day.class_date}`,
        day.school_id,
        school.emails,
        classDayReminder({
          school: school.name,
          day: { date: day.class_date, label: classesAndLabel(day) },
          documentsOpen: status === "completed",
        }),
        "class-day-reminder",
      );
    });

  const done = await db
    .from("training_requests")
    .select("id, school_id, requested_by")
    .eq("status", "completed")
    .gte("updated_at", `${addDays(todayIST(now), -DOCUMENTS_DAYS)}T00:00:00Z`);
  if (done.error) throw done.error;
  for (const tr of done.data)
    await run("documents-ready", () =>
      emailDocumentsReady({
        id: tr.id,
        schoolId: tr.school_id,
        bookedBy: tr.requested_by,
      }),
    );

  return { configured: true, counts };
}
