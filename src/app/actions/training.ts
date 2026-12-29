"use server";

import { reportProblem } from "@/lib/alerts";
import { refresh } from "next/cache";
import { after } from "next/server";
import { adminOrNull, getAccount } from "@/lib/auth/account";
import {
  GoogleError,
  cancelTrainingEvent,
  createTrainingEvent,
  googleConnection,
  moveTrainingEvent,
} from "@/lib/google";
import {
  emailBooking,
  emailDocumentsReady,
  emailTraining,
} from "@/lib/email/notify";
import { schoolContacts, teamEmails } from "@/lib/school-contacts";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  MAX_CLASS_DAYS,
  bookingDayProblem,
  cleanLabel,
  lastSlotDate,
} from "@/lib/class-days";
import { NO_CLASSES, classesAndLabel, cleanClasses } from "@/lib/classes";
import {
  MAX_SLOTS,
  cleanMeetLink,
  istIso,
  schoolSlotProblem,
  teamSlotProblem,
} from "@/lib/training";

/**
 * Booking the Teacher's Training Session. School staff offer times; Food
 * Pharmer's team confirms one (or any other time agreed on the phone),
 * changes it, completes or cancels. When the Google account is connected,
 * confirming creates a Calendar event with a Meet link and emails the
 * invites; when it isn't, the school gets our own email instead. Each
 * function checks who is calling.
 */

export type TrainingResult =
  | { ok: true; notice?: string }
  | { ok: false; error: string; errors?: Record<string, string> };

const SOMETHING_WRONG: TrainingResult = {
  ok: false,
  error: "Something went wrong on our side. Please try again.",
};
const OPEN = ["requested", "team_proposed", "confirmed"];
const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

type Slot = { date: string; time: string };
type Day = { date: string; label: string; classes: number[] };

/**
 * Staff: book the Teacher's Training Session and class days together
 * (1 to 3 training times, 1 to 5 class days after the last of them), or
 * change a booking that is still waiting for the team.
 */
export async function requestTraining(input: {
  slots: Slot[];
  teachers: string;
  notes: string;
  classDays: Day[];
}): Promise<TrainingResult> {
  const account = await getAccount();
  if (!account?.schoolId)
    return { ok: false, error: "Please log in and choose your school first." };

  const slots = Array.isArray(input.slots)
    ? input.slots.slice(0, MAX_SLOTS)
    : [];
  const errors: Record<string, string> = {};
  const starts: string[] = [];
  slots.forEach((s, i) => {
    const date = String(s?.date ?? "");
    const time = String(s?.time ?? "");
    const problem = schoolSlotProblem(date, time);
    if (problem) errors[`slot-${i}`] = problem;
    else starts.push(istIso(date, time)!);
  });
  if (!slots.length) errors["slot-0"] = "Please choose a date and time.";
  if (new Set(starts).size !== starts.length)
    errors[`slot-${slots.length - 1}`] = "You've chosen this time already.";

  const days = Array.isArray(input.classDays)
    ? input.classDays.slice(0, MAX_CLASS_DAYS)
    : [];
  const lastTraining = lastSlotDate(slots);
  days.forEach((d, i) => {
    const problem = bookingDayProblem(String(d?.date ?? ""), lastTraining);
    if (problem) errors[`day-${i}`] = problem;
    if (!cleanClasses(d?.classes).length) errors[`classes-${i}`] = NO_CLASSES;
  });
  if (!days.length) errors["day-0"] = "Please choose your class day.";
  const dates = days.map((d) => String(d?.date ?? ""));
  dates.forEach((d, i) => {
    if (dates.indexOf(d) !== i && !errors[`day-${i}`])
      errors[`day-${i}`] =
        "You've chosen this date already. Add all the classes to one day.";
  });

  const teachersText = String(input.teachers ?? "").trim();
  const teachers = teachersText ? Number(teachersText) : null;
  if (
    teachers !== null &&
    (!Number.isInteger(teachers) || teachers < 1 || teachers > 500)
  )
    errors.teachers = "Please enter a number, e.g. 6.";
  if (Object.keys(errors).length)
    return { ok: false, error: "Please check the dates and classes.", errors };

  const notes =
    String(input.notes ?? "")
      .trim()
      .slice(0, 2000) || null;
  try {
    const db = createAdminClient();
    const { data: waiting } = await db
      .from("training_requests")
      .select("id")
      .eq("school_id", account.schoolId)
      .in("status", OPEN)
      .maybeSingle();
    const { data, error } = await db.rpc("book_training", {
      p_school: account.schoolId,
      p_by: account.id,
      p_slots: starts.sort(),
      p_teachers: teachers,
      p_notes: notes,
      p_dates: dates,
      p_labels: days.map((d) => cleanLabel(d?.label) ?? ""),
      p_classes: days.map((d) => cleanClasses(d?.classes).join(",")),
    });
    if (error) throw error;
    if (data === "confirmed")
      return {
        ok: false,
        error:
          "Your training is already confirmed. To change it, please contact us.",
      };
    // After the reply, so a slow email never holds up the booking.
    const schoolId = account.schoolId;
    after(() =>
      emailBooking(schoolId, account, {
        changed: Boolean(waiting),
        slots: starts,
        teachers,
        notes,
        days: days.map((d) => ({
          date: d.date,
          label: classesAndLabel({
            classes: cleanClasses(d.classes),
            label: cleanLabel(d.label),
          }),
        })),
      }),
    );
    refresh();
    return { ok: true };
  } catch (e) {
    reportProblem("requestTraining", e);
    return SOMETHING_WRONG;
  }
}

/** Moves a school forward to a stage, never back. */
async function moveSchoolTo(schoolId: string, stage: "confirmed" | "trained") {
  const earlier =
    stage === "confirmed"
      ? ["registered", "contacted"]
      : ["registered", "contacted", "confirmed"];
  await createAdminClient()
    .from("schools")
    .update({ status: stage })
    .eq("id", schoolId)
    .in("status", earlier);
}

const NOT_TEAM: TrainingResult = {
  ok: false,
  error: "Please log in with a team account.",
};

function teamTime(date: string, time: string) {
  const problem = teamSlotProblem(String(date ?? ""), String(time ?? ""));
  return problem ? { problem } : { iso: istIso(date, time)! };
}

/**
 * Team: confirm a time, or change the time of a booked session straight
 * away (no need for the school to accept: the team has agreed it with them).
 * A booked session moved to another time counts as postponed.
 */
export async function confirmTraining(input: {
  id?: string;
  schoolId?: string;
  date: string;
  time: string;
  meetLink: string;
}): Promise<TrainingResult> {
  const me = await adminOrNull();
  if (!me) return NOT_TEAM;
  const when = teamTime(input.date, input.time);
  if ("problem" in when)
    return { ok: false, error: when.problem!, errors: { when: when.problem! } };

  const db = createAdminClient();
  let row: TeamRow | null = null;
  if (input.id) {
    row = await fullRow(input.id);
    if (!row || !OPEN.includes(row.status))
      return { ok: false, error: "This request has changed. Please reload." };
  } else {
    if (!isId(input.schoolId)) return SOMETHING_WRONG;
    const { data: open } = await db
      .from("training_requests")
      .select("id")
      .eq("school_id", input.schoolId)
      .in("status", OPEN)
      .maybeSingle();
    if (open)
      return {
        ok: false,
        error: "This school already has a request. Please reload.",
      };
  }
  const schoolId = row?.school_id ?? input.schoolId!;
  const wasBooked = row?.status === "confirmed" && row.confirmed_start;
  const moved =
    wasBooked &&
    new Date(row!.confirmed_start!).getTime() !== new Date(when.iso).getTime();
  if (wasBooked && !moved && !input.meetLink && row!.google_event_id)
    return { ok: true };

  // Meet link: from Google when connected, otherwise pasted by the team.
  let meetLink = row?.meet_link ?? null;
  let eventId = row?.google_event_id ?? null;
  let invited = row?.invited_emails ?? [];
  let createdEvent: string | null = null;
  let schoolInvited = true;
  const google = await googleConnection().catch(() => null);
  try {
    if (google) {
      const details = await schoolForInvite(schoolId, row?.requested_by);
      schoolInvited = details.emails.length > 0;
      invited = [...new Set([...details.emails, ...teamEmails()])];
      if (eventId) {
        const updated = await moveTrainingEvent(eventId, when.iso, invited);
        if (updated) meetLink = updated.meetLink ?? meetLink;
        else eventId = null; // deleted in Calendar: make a new one
      }
      if (!eventId) {
        const made = await createTrainingEvent({
          start: when.iso,
          schoolName: details.name,
          description: details.description,
          attendees: invited,
        });
        eventId = createdEvent = made.eventId;
        meetLink = made.meetLink ?? meetLink;
      }
    } else {
      const meet = cleanMeetLink(input.meetLink);
      if ("error" in meet)
        return {
          ok: false,
          error: meet.error!,
          errors: { meetLink: meet.error! },
        };
      meetLink = meet.link ?? meetLink;
    }
  } catch (e) {
    if (e instanceof GoogleError) return { ok: false, error: e.message };
    reportProblem("confirmTraining google", e);
    return SOMETHING_WRONG;
  }

  const values = {
    status: "confirmed",
    confirmed_start: when.iso,
    first_confirmed_start: row?.first_confirmed_start ?? when.iso,
    times_moved: (row?.times_moved ?? 0) + (moved ? 1 : 0),
    meet_link: meetLink,
    google_event_id: eventId,
    invited_emails: invited,
    handled_by: me.id,
  };
  const { error } = row
    ? await db.from("training_requests").update(values).eq("id", row.id)
    : await db
        .from("training_requests")
        .insert({ ...values, school_id: schoolId });
  if (error) {
    reportProblem("confirmTraining", error);
    if (createdEvent) await cancelTrainingEvent(createdEvent).catch(() => {});
    return SOMETHING_WRONG;
  }
  await moveSchoolTo(schoolId, "confirmed");
  // Google has emailed the invite or the new time; otherwise we do.
  const news = !wasBooked
    ? "confirmed"
    : moved
      ? "moved"
      : meetLink && meetLink !== row!.meet_link
        ? "link"
        : null;
  const emailed =
    !google &&
    news !== null &&
    (await emailTraining(news, {
      schoolId,
      bookedBy: row?.requested_by ?? null,
      start: when.iso,
      meetLink,
    })) === "sent";
  refresh();
  return {
    ok: true,
    notice: google
      ? [
          invited.length
            ? `Calendar invite sent to ${invited.join(", ")}.`
            : "Added to Google Calendar.",
          schoolInvited ? "" : "We had no school email to invite.",
        ]
          .join(" ")
          .trim()
      : emailed
        ? SCHOOL_EMAILED
        : undefined,
  };
}

const SCHOOL_EMAILED = "We've emailed the school.";

type TeamRow = {
  id: string;
  school_id: string;
  status: string;
  requested_by: string | null;
  confirmed_start: string | null;
  first_confirmed_start: string | null;
  times_moved: number;
  meet_link: string | null;
  google_event_id: string | null;
  invited_emails: string[];
};

async function fullRow(id: string) {
  if (!isId(id)) return null;
  const { data } = await createAdminClient()
    .from("training_requests")
    .select(
      "id, school_id, status, requested_by, confirmed_start, first_confirmed_start, times_moved, meet_link, google_event_id, invited_emails",
    )
    .eq("id", id)
    .maybeSingle();
  return data as TeamRow | null;
}

/** School name, who to invite, and the words in the calendar event. */
async function schoolForInvite(schoolId: string, requestedBy?: string | null) {
  const { name, place, emails } = await schoolContacts(schoolId, requestedBy);
  return {
    name,
    emails,
    description: [
      `Teacher's Training Session for ${name}${place ? `, ${place}` : ""}.`,
      "A 1-hour live session with Food Pharmer's trainer for the teachers who will run the Label Padhega India class.",
      "Join with the Google Meet link in this invite.",
    ].join("\n\n"),
  };
}

/** Team: save or change the meeting link of a confirmed training. */
export async function saveMeetLink(
  id: string,
  rawLink: string,
): Promise<TrainingResult> {
  if (!(await adminOrNull())) return NOT_TEAM;
  const row = await fullRow(id);
  if (!row || row.status !== "confirmed")
    return { ok: false, error: "This request has changed. Please reload." };
  const meet = cleanMeetLink(rawLink);
  if ("error" in meet)
    return { ok: false, error: meet.error!, errors: { meetLink: meet.error! } };
  const { error } = await createAdminClient()
    .from("training_requests")
    .update({ meet_link: meet.link })
    .eq("id", row.id);
  if (error) return SOMETHING_WRONG;
  const emailed =
    meet.link &&
    meet.link !== row.meet_link &&
    (await emailTraining("link", {
      schoolId: row.school_id,
      bookedBy: row.requested_by,
      start: row.confirmed_start,
      meetLink: meet.link,
    })) === "sent";
  refresh();
  return { ok: true, notice: emailed ? SCHOOL_EMAILED : undefined };
}

/** Team: mark a confirmed training done, or cancel an open one. */
export async function closeTraining(
  id: string,
  outcome: "completed" | "cancelled",
): Promise<TrainingResult> {
  const me = await adminOrNull();
  if (!me) return NOT_TEAM;
  const row = await fullRow(id);
  if (
    !row ||
    (outcome === "completed"
      ? row.status !== "confirmed"
      : !OPEN.includes(row.status))
  )
    return { ok: false, error: "This request has changed. Please reload." };
  let notice: string | undefined;
  let googleTold = false;
  if (outcome === "cancelled" && row.google_event_id) {
    try {
      googleTold = await cancelTrainingEvent(row.google_event_id);
      notice = googleTold
        ? "The Calendar invite was cancelled and guests were told."
        : "The event was already gone from Google Calendar.";
    } catch {
      notice =
        "Cancelled here, but Google Calendar couldn't be updated. Please delete the event in Google Calendar.";
    }
  }
  const { error } = await createAdminClient()
    .from("training_requests")
    .update({
      status: outcome === "completed" ? "completed" : "cancelled",
      handled_by: me.id,
    })
    .eq("id", row.id);
  if (error) {
    reportProblem("closeTraining", error);
    return SOMETHING_WRONG;
  }
  let emailed = false;
  if (outcome === "completed") {
    await moveSchoolTo(row.school_id, "trained");
    emailed =
      (await emailDocumentsReady({
        id: row.id,
        schoolId: row.school_id,
        bookedBy: row.requested_by,
      })) === "sent";
  } else if (!googleTold) {
    emailed =
      (await emailTraining("cancelled", {
        schoolId: row.school_id,
        bookedBy: row.requested_by,
        start: row.confirmed_start,
        meetLink: null,
      })) === "sent";
  }
  refresh();
  return {
    ok: true,
    notice:
      [notice, emailed && SCHOOL_EMAILED].filter(Boolean).join(" ") ||
      undefined,
  };
}
