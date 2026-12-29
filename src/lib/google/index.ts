import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  randomUUID,
} from "node:crypto";
import { reportProblem } from "@/lib/alerts";
import { createAdminClient } from "@/lib/supabase/admin";
import { SESSION_MINUTES } from "@/lib/training";

/**
 * Food Pharmer's Google account, connected once in Admin -> Settings. Used to
 * put training sessions in Google Calendar with a Meet link and email the
 * invites. Needs GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_TOKEN_KEY.
 */

export const GOOGLE_SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/calendar.events",
];

export function googleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_TOKEN_KEY,
  );
}

export class GoogleError extends Error {}

const RECONNECT =
  "Google Calendar isn't working. Please reconnect the Google account in Admin → Settings, then try again.";

function key() {
  // Any length of secret works: hash it to the 32 bytes AES-256 needs.
  return createHash("sha256").update(process.env.GOOGLE_TOKEN_KEY!).digest();
}

export function encrypt(text: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data]
    .map((b) => b.toString("base64"))
    .join(".");
}

function decrypt(value: string) {
  const [iv, tag, data] = value.split(".").map((p) => Buffer.from(p, "base64"));
  const decipher = createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString(
    "utf8",
  );
}

export async function googleConnection() {
  if (!googleConfigured()) return null;
  const { data } = await createAdminClient()
    .from("google_connection")
    .select("email, refresh_token_enc, connected_at")
    .eq("id", 1)
    .maybeSingle();
  return data;
}

async function accessToken() {
  const connection = await googleConnection();
  if (!connection) throw new GoogleError(RECONNECT);
  let refreshToken: string;
  try {
    refreshToken = decrypt(connection.refresh_token_enc);
  } catch {
    throw new GoogleError(RECONNECT);
  }
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    reportProblem(
      "google token refresh",
      `Google said ${res.status}: ${await res.text()}`,
    );
    throw new GoogleError(RECONNECT);
  }
  return ((await res.json()) as { access_token: string }).access_token;
}

/** Exchanges the code from Google's consent screen for a refresh token. */
export async function exchangeCode(code: string, redirectUri: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    console.error(
      "[google] code exchange failed",
      res.status,
      await res.text(),
    );
    return null;
  }
  const body = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    scope?: string;
  };
  if (!body.refresh_token || !body.scope?.includes("calendar.events"))
    return null;
  const who = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { authorization: `Bearer ${body.access_token}` },
    cache: "no-store",
  });
  const email = who.ok
    ? ((await who.json()) as { email?: string }).email
    : undefined;
  return { refreshToken: body.refresh_token, email: email ?? "Google account" };
}

const CALENDAR =
  "https://www.googleapis.com/calendar/v3/calendars/primary/events";

async function calendar(
  path: string,
  init: { method: string; body?: unknown },
) {
  const token = await accessToken();
  const res = await fetch(`${CALENDAR}${path}`, {
    method: init.method,
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok) {
    reportProblem(
      `google calendar ${init.method}`,
      `Google said ${res.status}: ${await res.text()}`,
    );
    throw new GoogleError(
      res.status === 401 || res.status === 403
        ? RECONNECT
        : "Google Calendar didn't respond. Please try again in a minute.",
    );
  }
  type Event = { id?: string; hangoutLink?: string };
  return res.status === 204 ? ({} as Event) : ((await res.json()) as Event);
}

function times(startIso: string) {
  const start = new Date(startIso);
  const end = new Date(start.getTime() + SESSION_MINUTES * 60_000);
  return {
    start: { dateTime: start.toISOString(), timeZone: "Asia/Kolkata" },
    end: { dateTime: end.toISOString(), timeZone: "Asia/Kolkata" },
  };
}

/** Creates the calendar event with a Meet link and emails the invites. */
export async function createTrainingEvent(input: {
  start: string;
  schoolName: string;
  description: string;
  attendees: string[];
}) {
  const event = await calendar("?conferenceDataVersion=1&sendUpdates=all", {
    method: "POST",
    body: {
      summary: `Food Pharmer: Teacher's Training Session · ${input.schoolName}`,
      description: input.description,
      ...times(input.start),
      attendees: input.attendees.map((email) => ({ email })),
      conferenceData: {
        createRequest: {
          requestId: randomUUID(),
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      guestsCanModify: false,
      reminders: { useDefault: true },
    },
  });
  if (!event?.id) throw new GoogleError("Google Calendar didn't respond.");
  let link = event.hangoutLink;
  if (!link) {
    // Meet links are sometimes made a moment after the event.
    await new Promise((r) => setTimeout(r, 1500));
    link = (await calendar(`/${event.id}`, { method: "GET" }))?.hangoutLink;
  }
  return { eventId: event.id, meetLink: link ?? null };
}

/** Moves the event; Google emails everyone the new time. Same Meet link. */
export async function moveTrainingEvent(
  eventId: string,
  start: string,
  attendees: string[],
) {
  const event = await calendar(
    `/${encodeURIComponent(eventId)}?conferenceDataVersion=1&sendUpdates=all`,
    {
      method: "PATCH",
      body: {
        ...times(start),
        attendees: attendees.map((email) => ({ email })),
      },
    },
  );
  return event ? { meetLink: event.hangoutLink ?? null } : null;
}

/** Cancels the event; Google emails everyone. False if it was already gone. */
export async function cancelTrainingEvent(eventId: string) {
  const done = await calendar(
    `/${encodeURIComponent(eventId)}?sendUpdates=all`,
    {
      method: "DELETE",
    },
  );
  return done !== null;
}
