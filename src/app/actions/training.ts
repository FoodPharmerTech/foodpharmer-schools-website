"use server";

import { refresh } from "next/cache";
import { adminOrNull, getAccount } from "@/lib/auth/account";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  MAX_SLOTS,
  cleanMeetLink,
  istIso,
  schoolSlotProblem,
  teamSlotProblem,
} from "@/lib/training";

/**
 * Booking teacher training. School staff offer times and accept the team's
 * suggestion; Food Pharmer's team confirms, suggests, changes, completes or
 * cancels. Each function checks who is calling.
 */

export type TrainingResult =
  { ok: true } | { ok: false; error: string; errors?: Record<string, string> };

const SOMETHING_WRONG: TrainingResult = {
  ok: false,
  error: "Something went wrong on our side. Please try again.",
};
const OPEN = ["requested", "team_proposed", "confirmed"];
const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

type Slot = { date: string; time: string };

/** Staff: offer 1 to 3 times (or change the times already offered). */
export async function requestTraining(input: {
  slots: Slot[];
  teachers: string;
  notes: string;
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

  const teachersText = String(input.teachers ?? "").trim();
  const teachers = teachersText ? Number(teachersText) : null;
  if (
    teachers !== null &&
    (!Number.isInteger(teachers) || teachers < 1 || teachers > 500)
  )
    errors.teachers = "Please enter a number, e.g. 6.";
  if (Object.keys(errors).length)
    return { ok: false, error: "Please check the times.", errors };

  const notes =
    String(input.notes ?? "")
      .trim()
      .slice(0, 2000) || null;
  const db = createAdminClient();
  try {
    const { data: open, error } = await db
      .from("training_requests")
      .select("id, status")
      .eq("school_id", account.schoolId)
      .in("status", OPEN)
      .maybeSingle();
    if (error) throw error;
    if (open?.status === "confirmed")
      return {
        ok: false,
        error:
          "Your training is already confirmed. To change it, please contact us.",
      };
    const values = {
      proposed_slots: starts.sort(),
      teachers,
      notes,
      status: "requested",
      team_proposed_start: null,
      requested_by: account.id,
    };
    const { error: saveError } = open
      ? await db.from("training_requests").update(values).eq("id", open.id)
      : await db
          .from("training_requests")
          .insert({ ...values, school_id: account.schoolId });
    if (saveError) throw saveError;
    refresh();
    return { ok: true };
  } catch (e) {
    console.error("[requestTraining]", e);
    return SOMETHING_WRONG;
  }
}

/** Staff: accept the time the team suggested. */
export async function acceptSuggestedTime(id: string): Promise<TrainingResult> {
  const account = await getAccount();
  if (!account?.schoolId || !isId(id)) return SOMETHING_WRONG;
  const db = createAdminClient();
  const { data: row } = await db
    .from("training_requests")
    .select("id, status, team_proposed_start")
    .eq("id", id)
    .eq("school_id", account.schoolId)
    .maybeSingle();
  if (!row || row.status !== "team_proposed" || !row.team_proposed_start)
    return { ok: false, error: "This suggestion has changed. Please reload." };
  const { error } = await db
    .from("training_requests")
    .update({ status: "confirmed", confirmed_start: row.team_proposed_start })
    .eq("id", id);
  if (error) {
    console.error("[acceptSuggestedTime]", error);
    return SOMETHING_WRONG;
  }
  await moveSchoolTo(account.schoolId, "confirmed");
  refresh();
  return { ok: true };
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

async function teamRow(id: string) {
  if (!isId(id)) return null;
  const { data } = await createAdminClient()
    .from("training_requests")
    .select("id, school_id, status")
    .eq("id", id)
    .maybeSingle();
  return data;
}

function teamTime(date: string, time: string) {
  const problem = teamSlotProblem(String(date ?? ""), String(time ?? ""));
  return problem ? { problem } : { iso: istIso(date, time)! };
}

/**
 * Team: confirm a time. Used for a time the school offered, the team's own
 * suggestion, a time agreed on the phone, or to change a confirmed time.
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
  const meet = cleanMeetLink(input.meetLink);
  if ("error" in meet)
    return { ok: false, error: meet.error!, errors: { meetLink: meet.error! } };

  const db = createAdminClient();
  const values = {
    status: "confirmed",
    confirmed_start: when.iso,
    meet_link: meet.link,
    team_proposed_start: null,
    handled_by: me.id,
  };
  try {
    let schoolId: string;
    if (input.id) {
      const row = await teamRow(input.id);
      if (!row || !OPEN.includes(row.status))
        return { ok: false, error: "This request has changed. Please reload." };
      const { error } = await db
        .from("training_requests")
        .update(values)
        .eq("id", row.id);
      if (error) throw error;
      schoolId = row.school_id;
    } else {
      // Booking for a school that hasn't asked on the site.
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
      const { error } = await db
        .from("training_requests")
        .insert({ ...values, school_id: input.schoolId });
      if (error) throw error;
      schoolId = input.schoolId;
    }
    await moveSchoolTo(schoolId, "confirmed");
    refresh();
    return { ok: true };
  } catch (e) {
    console.error("[confirmTraining]", e);
    return SOMETHING_WRONG;
  }
}

/** Team: suggest a different time for the school to accept. */
export async function suggestTime(input: {
  id: string;
  date: string;
  time: string;
  message: string;
}): Promise<TrainingResult> {
  const me = await adminOrNull();
  if (!me) return NOT_TEAM;
  const row = await teamRow(input.id);
  if (!row || !["requested", "team_proposed"].includes(row.status))
    return { ok: false, error: "This request has changed. Please reload." };
  const when = teamTime(input.date, input.time);
  if ("problem" in when)
    return { ok: false, error: when.problem!, errors: { when: when.problem! } };
  const { error } = await createAdminClient()
    .from("training_requests")
    .update({
      status: "team_proposed",
      team_proposed_start: when.iso,
      team_message:
        String(input.message ?? "")
          .trim()
          .slice(0, 1000) || null,
      handled_by: me.id,
    })
    .eq("id", row.id);
  if (error) {
    console.error("[suggestTime]", error);
    return SOMETHING_WRONG;
  }
  refresh();
  return { ok: true };
}

/** Team: save or change the meeting link of a confirmed training. */
export async function saveMeetLink(
  id: string,
  rawLink: string,
): Promise<TrainingResult> {
  if (!(await adminOrNull())) return NOT_TEAM;
  const row = await teamRow(id);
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
  refresh();
  return { ok: true };
}

/** Team: mark a confirmed training done, or cancel an open one. */
export async function closeTraining(
  id: string,
  outcome: "completed" | "cancelled",
): Promise<TrainingResult> {
  const me = await adminOrNull();
  if (!me) return NOT_TEAM;
  const row = await teamRow(id);
  if (
    !row ||
    (outcome === "completed"
      ? row.status !== "confirmed"
      : !OPEN.includes(row.status))
  )
    return { ok: false, error: "This request has changed. Please reload." };
  const { error } = await createAdminClient()
    .from("training_requests")
    .update({
      status: outcome === "completed" ? "completed" : "cancelled",
      handled_by: me.id,
    })
    .eq("id", row.id);
  if (error) {
    console.error("[closeTraining]", error);
    return SOMETHING_WRONG;
  }
  if (outcome === "completed") await moveSchoolTo(row.school_id, "trained");
  refresh();
  return { ok: true };
}
