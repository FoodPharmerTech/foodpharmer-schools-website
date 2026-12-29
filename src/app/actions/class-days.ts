"use server";

import { reportProblem } from "@/lib/alerts";
import { refresh } from "next/cache";
import { adminOrNull, getAccount } from "@/lib/auth/account";
import {
  MAX_CLASS_DAYS,
  cleanLabel,
  schoolCanEdit,
  schoolDateProblem,
  teamDateProblem,
} from "@/lib/class-days";
import { NO_CLASSES, cleanClasses } from "@/lib/classes";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayIST } from "@/lib/training";
import { latestTraining } from "@/lib/training-data";

/**
 * Class days. School staff choose them with their Teacher's Training
 * Session booking (see requestTraining), then can change or add them (up to
 * 5, keeping at least one) until the day before;
 * Food Pharmer's team can add, move, mark held or cancel any. Each function
 * checks who is calling.
 */

export type ClassDayResult =
  { ok: true } | { ok: false; error: string; errors?: Record<string, string> };

const SOMETHING_WRONG: ClassDayResult = {
  ok: false,
  error: "Something went wrong on our side. Please try again.",
};
const CHANGED: ClassDayResult = {
  ok: false,
  error: "This class day has changed. Please reload the page.",
};
const isId = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const dateOf = (iso: string) => todayIST(new Date(iso));

/** The date of the school's booked training, or why it can't choose yet. */
async function trainingDateFor(schoolId: string) {
  const training = await latestTraining(schoolId);
  if (
    !training?.confirmed_start ||
    !["confirmed", "completed"].includes(training.status)
  )
    return null;
  return dateOf(training.confirmed_start);
}

async function rowFor(id: string) {
  if (!isId(id)) return null;
  const { data } = await createAdminClient()
    .from("class_days")
    .select("id, school_id, class_date, status, first_date, times_moved")
    .eq("id", id)
    .maybeSingle();
  return data;
}

/** True when the date already has a planned class day for this school. */
async function dateTaken(schoolId: string, date: string, exceptId?: string) {
  let q = createAdminClient()
    .from("class_days")
    .select("id")
    .eq("school_id", schoolId)
    .eq("class_date", date)
    .eq("status", "scheduled");
  if (exceptId) q = q.neq("id", exceptId);
  const { data } = await q;
  return Boolean(data?.length);
}

const TAKEN =
  "You already have a class day on this date. Add the other classes to that day instead.";

/** Staff: add a class day, or change one (id). */
export async function saveSchoolClassDay(input: {
  id?: string;
  date: string;
  label: string;
  classes: number[];
}): Promise<ClassDayResult> {
  const account = await getAccount();
  if (!account?.schoolId)
    return { ok: false, error: "Please log in and choose your school first." };
  const schoolId = account.schoolId;
  const trainingDate = await trainingDateFor(schoolId);
  if (!trainingDate)
    return {
      ok: false,
      error:
        "You can choose class days once your Teacher's Training Session is booked.",
    };
  const date = String(input.date ?? "");
  const problem = schoolDateProblem(date, trainingDate);
  if (problem) return { ok: false, error: problem, errors: { date: problem } };
  const classes = cleanClasses(input.classes);
  if (!classes.length)
    return { ok: false, error: NO_CLASSES, errors: { classes: NO_CLASSES } };
  const label = cleanLabel(input.label);
  const db = createAdminClient();

  try {
    if (input.id) {
      const row = await rowFor(input.id);
      if (!row || row.school_id !== schoolId || row.status !== "scheduled")
        return CHANGED;
      if (!schoolCanEdit(row.class_date))
        return {
          ok: false,
          error:
            "This class day can't be changed on or after the day. Please contact us.",
        };
      if (await dateTaken(schoolId, date, row.id))
        return { ok: false, error: TAKEN, errors: { date: TAKEN } };
      const moved = row.class_date !== date;
      const { error } = await db
        .from("class_days")
        .update({
          class_date: date,
          label,
          classes,
          times_moved: row.times_moved + (moved ? 1 : 0),
          updated_by: account.id,
        })
        .eq("id", row.id);
      if (error) throw error;
    } else {
      const { count } = await db
        .from("class_days")
        .select("id", { count: "exact", head: true })
        .eq("school_id", schoolId)
        .eq("status", "scheduled");
      if ((count ?? 0) >= MAX_CLASS_DAYS)
        return {
          ok: false,
          error: `You can plan up to ${MAX_CLASS_DAYS} class days. Please contact us if you need more.`,
        };
      if (await dateTaken(schoolId, date))
        return { ok: false, error: TAKEN, errors: { date: TAKEN } };
      const { error } = await db.from("class_days").insert({
        school_id: schoolId,
        class_date: date,
        first_date: date,
        label,
        classes,
        source: "school",
        created_by: account.id,
        updated_by: account.id,
      });
      if (error) throw error;
    }
    refresh();
    return { ok: true };
  } catch (e) {
    reportProblem("saveSchoolClassDay", e);
    return SOMETHING_WRONG;
  }
}

/** Staff: remove a class day (until the day before). */
export async function removeSchoolClassDay(
  id: string,
): Promise<ClassDayResult> {
  const account = await getAccount();
  if (!account?.schoolId) return SOMETHING_WRONG;
  const row = await rowFor(id);
  if (!row || row.school_id !== account.schoolId || row.status !== "scheduled")
    return CHANGED;
  if (!schoolCanEdit(row.class_date))
    return {
      ok: false,
      error:
        "This class day can't be removed on or after the day. Please contact us.",
    };
  const { count } = await createAdminClient()
    .from("class_days")
    .select("id", { count: "exact", head: true })
    .eq("school_id", account.schoolId)
    .eq("status", "scheduled");
  if ((count ?? 0) <= 1)
    return {
      ok: false,
      error:
        "You need at least one class day. Change its date instead, or contact us.",
    };
  const { error } = await createAdminClient()
    .from("class_days")
    .update({ status: "cancelled", updated_by: account.id })
    .eq("id", row.id);
  if (error) return SOMETHING_WRONG;
  refresh();
  return { ok: true };
}

const NOT_TEAM: ClassDayResult = {
  ok: false,
  error: "Please log in with a team account.",
};

/** Team: add a class day for a school (any count), or move one (id). */
export async function saveTeamClassDay(input: {
  id?: string;
  schoolId?: string;
  date: string;
  label: string;
  classes: number[];
}): Promise<ClassDayResult> {
  const me = await adminOrNull();
  if (!me) return NOT_TEAM;
  const date = String(input.date ?? "");
  const problem = teamDateProblem(date);
  if (problem) return { ok: false, error: problem, errors: { date: problem } };
  const classes = cleanClasses(input.classes);
  if (!classes.length)
    return { ok: false, error: NO_CLASSES, errors: { classes: NO_CLASSES } };
  const label = cleanLabel(input.label);
  const db = createAdminClient();
  try {
    if (input.id) {
      const row = await rowFor(input.id);
      if (!row || row.status === "cancelled") return CHANGED;
      if (await dateTaken(row.school_id, date, row.id))
        return {
          ok: false,
          error: "This school already has a class day on that date.",
          errors: { date: "This school already has a class day on that date." },
        };
      const moved = row.class_date !== date;
      const { error } = await db
        .from("class_days")
        .update({
          class_date: date,
          label,
          classes,
          status: "scheduled",
          times_moved: row.times_moved + (moved ? 1 : 0),
          updated_by: me.id,
        })
        .eq("id", row.id);
      if (error) throw error;
    } else {
      if (!isId(input.schoolId)) return SOMETHING_WRONG;
      if (await dateTaken(input.schoolId, date))
        return {
          ok: false,
          error: "This school already has a class day on that date.",
          errors: { date: "This school already has a class day on that date." },
        };
      const { error } = await db.from("class_days").insert({
        school_id: input.schoolId,
        class_date: date,
        first_date: date,
        label,
        classes,
        source: "team",
        created_by: me.id,
        updated_by: me.id,
      });
      if (error) throw error;
    }
    refresh();
    return { ok: true };
  } catch (e) {
    reportProblem("saveTeamClassDay", e);
    return SOMETHING_WRONG;
  }
}

/**
 * Team: mark a class day held, cancel it, or put a held/cancelled day back
 * to planned. When every planned day of a school is held, the school moves
 * to "Class day done".
 */
export async function setClassDayStatus(
  id: string,
  status: "held" | "cancelled" | "scheduled",
): Promise<ClassDayResult> {
  const me = await adminOrNull();
  if (!me) return NOT_TEAM;
  if (!["held", "cancelled", "scheduled"].includes(status))
    return SOMETHING_WRONG;
  const row = await rowFor(id);
  if (!row || row.status === status) return CHANGED;
  if (status === "held" && row.class_date > todayIST())
    return {
      ok: false,
      error: "A class day can be marked held on or after the day.",
    };
  const db = createAdminClient();
  if (
    status === "scheduled" &&
    (await dateTaken(row.school_id, row.class_date, row.id))
  )
    return {
      ok: false,
      error: "This school already has another class day on that date.",
    };
  const { error } = await db
    .from("class_days")
    .update({ status, updated_by: me.id })
    .eq("id", row.id);
  if (error) {
    reportProblem("setClassDayStatus", error);
    return SOMETHING_WRONG;
  }
  if (status === "held") {
    const { count } = await db
      .from("class_days")
      .select("id", { count: "exact", head: true })
      .eq("school_id", row.school_id)
      .eq("status", "scheduled");
    if (!count)
      await db
        .from("schools")
        .update({ status: "class-done" })
        .eq("id", row.school_id)
        .in("status", ["registered", "contacted", "confirmed", "trained"]);
  }
  refresh();
  return { ok: true };
}
