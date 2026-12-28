/**
 * The school's four steps and where each stands: 1 book and attend the
 * Teacher's Training Session (with class days), 2 school documents (open
 * once training is done), 3 class video (opens on a class day), 4 student
 * certificates (open once a class day has taken place). Dates in IST.
 */
import type { StepState } from "@/components/dashboard/journey";
import { formatClassDate, whenLabel } from "@/lib/class-days";
import { formatSlot, todayIST } from "@/lib/training";

type T = { status: string; confirmed_start: string | null } | null;
type D = { class_date: string; status: string };
/** Certificates made so far for each class day that took place. */
type C = { blocked: boolean; days: { made: number }[] };

export function classDayToday(days: D[], today = todayIST()) {
  return days.some((d) => d.status !== "cancelled" && d.class_date === today);
}

export function nextClassDay(days: D[], today = todayIST()) {
  return (
    days
      .filter((d) => d.status === "scheduled" && d.class_date >= today)
      .map((d) => d.class_date)
      .sort()[0] ?? null
  );
}

export function journeyStates(
  training: T,
  days: D[],
  certificates: C,
): StepState[] {
  const today = todayIST();
  const trainingDone = training?.status === "completed";
  const isToday = classDayToday(days, today);
  const started =
    isToday ||
    days.some(
      (d) =>
        d.status === "held" ||
        (d.status === "scheduled" && d.class_date < today),
    );
  const allHeld =
    days.some((d) => d.status === "held") && !nextClassDay(days, today);
  return [
    trainingDone ? "done" : "current",
    !trainingDone ? "locked" : started ? "done" : "current",
    isToday ? "current" : allHeld ? "done" : "locked",
    certificates.blocked || !certificates.days.length
      ? "locked"
      : certificates.days.some((d) => !d.made)
        ? "current"
        : "done",
  ];
}

export function nextAction(states: StepState[], training: T, days: D[]) {
  const next = nextClassDay(days);
  const stillToday = classDayToday(days.filter((d) => d.status !== "held"));
  if (states[3] === "current" && !stillToday)
    return "Next: make your students' certificates.";
  if (states[2] === "current")
    return "Today is your class day: open the class video.";
  if (states.every((s) => s === "done"))
    return "Thank you for running the class.";
  if (states[0] === "current") {
    if (!training || training.status === "cancelled")
      return "Next: book your training and class day.";
    if (training.status === "confirmed" && training.confirmed_start)
      return `Next: your Teacher's Training Session, ${formatSlot(training.confirmed_start)}.`;
    return "Next: we'll confirm your training time.";
  }
  if (states[1] === "current")
    return next
      ? `Next: print your class documents before ${formatClassDate(next)}.`
      : "Next: print your class documents.";
  return next
    ? `Next: class day, ${formatClassDate(next)} (${whenLabel(next).toLowerCase()}).`
    : "Next: choose your next class day.";
}

/** "Good morning" etc. by the time in India. */
export function greeting(now = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      hourCycle: "h23",
    }).format(now),
  );
  return hour < 12
    ? "Good morning"
    : hour < 17
      ? "Good afternoon"
      : "Good evening";
}
