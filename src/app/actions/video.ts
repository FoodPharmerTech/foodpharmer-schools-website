"use server";

import { getAccount } from "@/lib/auth/account";
import { schoolClassDays } from "@/lib/class-days-data";
import { type ClassVideo, muxConfigured, signClassVideo } from "@/lib/mux";
import { createAdminClient } from "@/lib/supabase/admin";
import { todayIST } from "@/lib/training";

export type StartResult =
  | { ok: true; video: ClassVideo; playId: string | null }
  | { ok: false; error: string };

const fail = (error: string): StartResult => ({ ok: false, error });

/**
 * Opens the class video: for school staff only on their class day (IST),
 * and for the team any day as a preview that isn't counted.
 */
export async function startClassVideo(): Promise<StartResult> {
  const account = await getAccount();
  if (!account) return fail("Please log in again to play the video.");
  if (!muxConfigured())
    return fail("The class video isn't ready yet. Please call us.");
  try {
    if (account.accountType === "admin")
      return { ok: true, video: signClassVideo(), playId: null };
    if (!account.schoolId) return fail("Please choose your school first.");

    const today = (await schoolClassDays(account.schoolId)).filter(
      (d) => d.class_date === todayIST() && d.status !== "cancelled",
    );
    const day = today.find((d) => d.status === "scheduled") ?? today[0];
    if (!day)
      return fail(
        "The video only plays on your class day. Please contact us if you need another day.",
      );
    const video = signClassVideo();
    // Counting must never stop a class from watching.
    const playId = await playFor(day.id, account.schoolId, account.id).catch(
      (e) => {
        console.error("[startClassVideo] couldn't record the play", e);
        return null;
      },
    );
    return { ok: true, video, playId };
  } catch (e) {
    console.error("[startClassVideo]", e);
    return fail("The video didn't open. Please try again, or call us.");
  }
}

/** Carries on this person's unfinished play of the day, or starts one. */
async function playFor(classDayId: string, schoolId: string, userId: string) {
  const db = createAdminClient();
  const { data: open, error } = await db
    .from("video_plays")
    .select("id")
    .eq("class_day_id", classDayId)
    .eq("user_id", userId)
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
    })
    .select("id")
    .single();
  if (failed) throw failed;
  return data.id as string;
}
