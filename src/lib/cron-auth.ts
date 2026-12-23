import "server-only";
import { timingSafeEqual } from "node:crypto";

/** True when Vercel Cron is calling: it sends `Bearer <CRON_SECRET>`. */
export function isCronRequest(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization");
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);
  return (
    expected.length === received.length && timingSafeEqual(expected, received)
  );
}
