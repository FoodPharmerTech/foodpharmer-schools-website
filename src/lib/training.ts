/**
 * Training session times, shared by the browser and the server. Everything
 * is in IST (Asia/Kolkata); a session is 60 minutes.
 */

export const SESSION_MINUTES = 60;
/** Days between today and the earliest time a school may pick. */
export const SCHOOL_DAYS_AHEAD = 3;
export const MAX_SLOTS = 3;

/** Start times a school can choose: 9:00 am to 5:00 pm, every 30 minutes. */
export const startTimes = Array.from({ length: 17 }, (_, i) => {
  const minutes = 9 * 60 + i * 30;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const label = `${h > 12 ? h - 12 : h}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
  return { value, label };
});

/** Today's date in IST, as YYYY-MM-DD. */
export function todayIST(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(
    now,
  );
}

/** YYYY-MM-DD plus some days. */
export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const earliestSchoolDate = (now = new Date()) =>
  addDays(todayIST(now), SCHOOL_DAYS_AHEAD);

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** "2026-01-06" + "10:00" in IST → ISO time, or null if not a real time. */
export function istIso(date: string, time: string) {
  if (!DATE.test(date) || !TIME.test(time)) return null;
  const d = new Date(`${date}T${time}:00+05:30`);
  if (Number.isNaN(d.getTime())) return null;
  // Rejects dates such as 31 February, which roll over.
  if (todayIST(d) !== date) return null;
  return d.toISOString();
}

/** ISO time → { date, time } in IST, for filling a form. */
export function splitIST(iso: string) {
  const d = new Date(iso);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(d);
  return { date: todayIST(d), time: parts };
}

/** What's wrong with a time a school offers, if anything. */
export function schoolSlotProblem(
  date: string,
  time: string,
  now = new Date(),
) {
  if (!date) return "Please choose a date.";
  if (!time) return "Please choose a time.";
  if (!istIso(date, time)) return "Please choose a valid date and time.";
  if (!startTimes.some((t) => t.value === time))
    return "Please choose a time between 9 am and 5 pm.";
  if (date < earliestSchoolDate(now))
    return `Please choose a date at least ${SCHOOL_DAYS_AHEAD} days from today.`;
  if (date > addDays(todayIST(now), 365))
    return "Please choose a date within the next year.";
  return undefined;
}

/** The team can pick any future time. */
export function teamSlotProblem(date: string, time: string, now = new Date()) {
  const iso = istIso(date, time);
  if (!iso) return "Please choose a date and time.";
  if (new Date(iso).getTime() < now.getTime() - 60_000)
    return "Please choose a time in the future.";
  return undefined;
}

const dayFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
  day: "numeric",
  month: "short",
});
const timeFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const fmtTime = (d: Date) =>
  timeFormat
    .format(d)
    .replace(/\s?(am|pm)$/i, (m) => ` ${m.trim().toLowerCase()}`);

/** "Tue, 6 Jan, 10:00 am" */
export function formatSlot(iso: string) {
  const d = new Date(iso);
  return `${dayFormat.format(d)}, ${fmtTime(d)}`;
}

/** "Tue, 6 Jan, 10:00 am to 11:00 am (IST)" */
export function formatSession(iso: string) {
  const start = new Date(iso);
  const end = new Date(start.getTime() + SESSION_MINUTES * 60_000);
  return `${dayFormat.format(start)}, ${fmtTime(start)} to ${fmtTime(end)} (IST)`;
}

/** Link that opens Google Calendar with the session filled in. */
export function addToCalendarUrl(iso: string, meetLink?: string | null) {
  const stamp = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  const start = new Date(iso);
  const end = new Date(start.getTime() + SESSION_MINUTES * 60_000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "Food Pharmer: Teacher's Training Session",
    dates: `${stamp(start)}/${stamp(end)}`,
    details: meetLink
      ? `Join on Google Meet: ${meetLink}`
      : "Food Pharmer will share the Google Meet link before the session.",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

/** Accepts a Google Meet, Zoom or other https link. */
export function cleanMeetLink(raw: unknown) {
  const v = String(raw ?? "").trim();
  if (!v) return { link: null as string | null };
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" || !url.hostname.includes("."))
      throw new Error();
    return { link: url.toString().slice(0, 300) };
  } catch {
    return { error: "Please paste the full meeting link." };
  }
}

export const trainingStatusLabel: Record<string, string> = {
  requested: "Waiting for us",
  team_proposed: "Waiting for us",
  postponed: "Postponed",
  confirmed: "Confirmed",
  completed: "Done",
  cancelled: "Cancelled",
};
