import { timingSafeEqual } from "node:crypto";

/**
 * Daily keep-alive for the Supabase free plan, which pauses a project after
 * 7 days without activity. Vercel Cron calls this route once a day (see
 * vercel.json) and sends `Authorization: Bearer <CRON_SECRET>`.
 *
 * It runs one tiny real query against the `keep_alive` table, so Supabase
 * sees database activity. The table and its read policy are created by the
 * first database migration (Phase 2).
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (
    !cronSecret ||
    !isAuthorized(request.headers.get("authorization"), cronSecret)
  ) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    console.error("[keep-alive] Supabase environment variables are not set");
    return Response.json(
      { ok: false, error: "supabase not configured" },
      { status: 503 },
    );
  }

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/keep_alive?select=id&limit=1`,
      {
        headers: { apikey: supabaseKey },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!res.ok) {
      console.error(
        `[keep-alive] Supabase responded ${res.status}: ${await res.text()}`,
      );
      return Response.json({ ok: false, status: res.status }, { status: 502 });
    }

    return Response.json({ ok: true, pingedAt: new Date().toISOString() });
  } catch (error) {
    console.error("[keep-alive] Request to Supabase failed", error);
    return Response.json(
      { ok: false, error: "request failed" },
      { status: 502 },
    );
  }
}

function isAuthorized(header: string | null, secret: string): boolean {
  if (!header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);
  return (
    expected.length === received.length && timingSafeEqual(expected, received)
  );
}
