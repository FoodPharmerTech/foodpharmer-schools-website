/**
 * Class day rules, shared by the browser and the server. Dates are calendar
 * days in IST (Asia/Kolkata), stored as YYYY-MM-DD.
 */
import { addDays, todayIST } from "@/lib/training";

export const MAX_CLASS_DAYS = 5;
export const LABEL_MAX = 60;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isRealDate(date: string) {
  if (!DATE.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date;
}

/** First date a school may choose: the day after both today and training. */
export function earliestClassDate(
  trainingDate: string | null,
  now = new Date(),
) {
  const tomorrow = addDays(todayIST(now), 1);
  const afterTraining = trainingDate ? addDays(trainingDate, 1) : tomorrow;
  return afterTraining > tomorrow ? afterTraining : tomorrow;
}

/** What's wrong with a date a school chose, if anything. */
export function schoolDateProblem(
  date: string,
  trainingDate: string | null,
  now = new Date(),
) {
  if (!date) return "Please choose a date.";
  if (!isRealDate(date)) return "Please choose a valid date.";
  const earliest = earliestClassDate(trainingDate, now);
  if (date < earliest)
    return trainingDate && earliest === addDays(trainingDate, 1)
      ? "Please choose a date after your Teacher's Training Session."
      : "Please choose a date from tomorrow onwards.";
  if (date > addDays(todayIST(now), 365))
    return "Please choose a date within the next year.";
  return undefined;
}

/** The latest date among the training times offered (YYYY-MM-DD), if any. */
export function lastSlotDate(slots: { date: string }[]) {
  const dates = slots
    .map((s) => s.date)
    .filter(isRealDate)
    .sort();
  return dates.at(-1) ?? null;
}

/**
 * A class day chosen while booking: after every training time offered, so
 * it falls after the training whichever time the team confirms.
 */
export function bookingDayProblem(
  date: string,
  lastTrainingDate: string | null,
  now = new Date(),
) {
  if (!date) return "Please choose a date.";
  if (!isRealDate(date)) return "Please choose a valid date.";
  if (lastTrainingDate && date <= lastTrainingDate)
    return "Please choose a date after your training dates.";
  return schoolDateProblem(date, lastTrainingDate, now);
}

/** The team can choose today or any later date. */
export function teamDateProblem(date: string, now = new Date()) {
  if (!date || !isRealDate(date)) return "Please choose a date.";
  if (date < todayIST(now)) return "Please choose today or a later date.";
  return undefined;
}

/** Schools can change or remove a class day until the day before. */
export const schoolCanEdit = (classDate: string, now = new Date()) =>
  classDate > todayIST(now);

export function cleanLabel(raw: unknown) {
  return (
    String(raw ?? "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, LABEL_MAX) || null
  );
}

const longDay = new Intl.DateTimeFormat("en-IN", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

/**
 * "Wed, 13 Jan 2027". Put together from its parts because browsers and the
 * server punctuate the full format differently.
 */
export function formatClassDate(date: string) {
  const parts = longDay.formatToParts(new Date(`${date}T00:00:00Z`));
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("weekday")}, ${get("day")} ${get("month")} ${get("year")}`;
}

/** Days from today (IST) to a date: 0 = today, 1 = tomorrow. */
export function daysUntil(date: string, now = new Date()) {
  const ms =
    new Date(`${date}T00:00:00Z`).getTime() -
    new Date(`${todayIST(now)}T00:00:00Z`).getTime();
  return Math.round(ms / 86_400_000);
}

export function whenLabel(date: string, now = new Date()) {
  const n = daysUntil(date, now);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n > 1) return `In ${n} days`;
  return n === -1 ? "Yesterday" : `${-n} days ago`;
}
