import { reportProblem } from "@/lib/alerts";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * "Still watching": the class video page sends the seconds played since its
 * last update. The play's id is a random one given only to the person who
 * pressed play, so no login is needed (it may run out during a long class).
 * The database limits what can be added (migration 0011).
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    id?: unknown;
    seconds?: unknown;
    duration?: unknown;
  } | null;
  const id = String(body?.id ?? "");
  const seconds = Number(body?.seconds);
  const duration = Math.round(Number(body?.duration));
  if (
    !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) ||
    !(seconds > 0 && seconds < 86_400) ||
    !(duration > 0 && duration < 86_400)
  )
    return Response.json({ ok: false }, { status: 400 });

  const { error } = await createAdminClient().rpc("record_video_watch", {
    p_play: id,
    p_seconds: Math.round(seconds * 10) / 10,
    p_duration: duration,
  });
  if (error) {
    reportProblem("video/watch", error);
    return Response.json({ ok: false }, { status: 500 });
  }
  return Response.json({ ok: true });
}
