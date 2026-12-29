"use server";

import { reportProblem } from "@/lib/alerts";
import { getAccount } from "@/lib/auth/account";
import { schoolClassDays } from "@/lib/class-days-data";
import { type Level, isLevel, levelsFor } from "@/lib/classes";
import { type ClassVideo, muxConfigured, signClassVideo } from "@/lib/mux";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayIST } from "@/lib/training";

export type StartResult =
  | { ok: true; video: ClassVideo; playId: string | null }
  | { ok: false; error: string };

const fail = (error: string): StartResult => ({ ok: false, error });

/**
 * Opens a class video: for school staff only on their class day (IST) and
 * only the one for the classes booked that day (juniors or seniors), and for the team any day as a preview that isn't counted.
 */
export async function startClassVideo(level: Level): Promise<StartResult> {
  if (!isLevel(level)) return fail("Please reload the page and try again.");
  const account = await getAccount();
  if (!account) return fail("Please log in again to play the video.");
  if (!muxConfigured(level))
    return fail("The class video isn't ready yet. Please call us.");
  try {
    if (account.accountType === "admin")
      return { ok: true, video: signClassVideo(level), playId: null };
    if (!account.schoolId) return fail("Please choose your school first.");

    const today = (await schoolClassDays(account.schoolId)).filter(
      (d) => d.class_date === todayIST() && d.status !== "cancelled",
    );
    if (!today.length)
      return fail(
        "The video only plays on your class day. Please contact us if you need another day.",
      );
    const right = today.filter((d) => levelsFor(d.classes).includes(level));
    const day = right.find((d) => d.status === "scheduled") ?? right[0];
    if (!day)
      return fail(
        "This video isn't for the classes you booked today. Please contact us if they have changed.",
      );
    const video = signClassVideo(level);
    // Counting must never stop a class from watching.
    const playId = await playFor(
      day.id,
      account.schoolId,
      account.id,
      level,
    ).catch((e) => {
      reportProblem("startClassVideo couldn't record the play", e);
      return null;
    });
    return { ok: true, video, playId };
  } catch (e) {
    reportProblem("startClassVideo", e);
    return fail("The video didn't open. Please try again, or call us.");
  }
}

/** Carries on this person's unfinished play of the day, or starts one. */
async function playFor(
  classDayId: string,
  schoolId: string,
  userId: string,
  level: Level,
) {
  const db = createAdminClient();
  const { data: open, error } = await db
    .from("video_plays")
    .select("id")
    .eq("class_day_id", classDayId)
    .eq("user_id", userId)
    .eq("level", level)
    .is("completed_at", null)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (open) return open.id as string;
  const { data, error: failed } = await db
    .from("video_plays")
    .insert({
      class_day_id: classDayId,
      school_id: schoolId,
      user_id: userId,
      level,
    })
    .select("id")
    .single();
  if (failed) throw failed;
  return data.id as string;
}
