import { site } from "@/config/site";
import { formatClassDate } from "@/lib/class-days";
import { type Content, renderEmail } from "@/lib/email/layout";
import { formatSession, formatSlot } from "@/lib/training";

/** The words of each email (PRD 5.11). Sending rules are in notify.ts. */

const TRAINING = "Teacher's Training Session";
const page = (path: string) =>
  `${(process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "")}${path}`;
const dashboard = { label: "Open your dashboard", url: page("/dashboard") };
const render = (c: Omit<Content, "contact">) =>
  renderEmail({
    ...c,
    contact: { email: site.contactEmail, phone: site.contactPhone },
  });

export const codeEmail = (c: {
  code: string;
  purpose: "signup" | "login";
  minutes: number;
}) =>
  render({
    subject: `${c.code} is your Health in Schools code`,
    preview: `It works for ${c.minutes} minutes.`,
    title: c.purpose === "signup" ? "Confirm your email" : "Your login code",
    body: [
      c.purpose === "signup"
        ? "Type this code on the sign-up page to confirm your email address."
        : "Type this code on the login page to log in.",
      { code: c.code },
    ],
    note: `The code works once, for ${c.minutes} minutes. Please don't share it with anyone. If you didn't ask for it, you can ignore this email.`,
  });

type Day = { date: string; label: string | null };
const dayLine = (d: Day) =>
  `${formatClassDate(d.date)}${d.label ? ` (${d.label})` : ""}`;

export type Booking = {
  school: string;
  place: string;
  bookedBy: string;
  /** True when they changed a booking that was still waiting. */
  changed: boolean;
  slots: string[];
  teachers: number | null;
  notes: string | null;
  days: Day[];
};

const bookingFacts = (b: Booking): [string, string | string[]][] => [
  [
    b.slots.length > 1 ? "Training times offered (IST)" : "Training time (IST)",
    b.slots.map(formatSlot),
  ],
  [b.days.length > 1 ? "Class days" : "Class day", b.days.map(dayLine)],
  ...(b.teachers
    ? ([["Teachers joining", String(b.teachers)]] as [string, string][])
    : []),
  ...(b.notes ? ([["Notes", b.notes]] as [string, string][]) : []),
];

export const bookingReceived = (b: Booking) =>
  render({
    subject: b.changed
      ? "We've got your changed booking"
      : `We've got your ${TRAINING} booking`,
    preview: "We'll check the times and confirm one.",
    title: b.changed ? "Your booking is updated" : "We've got your booking",
    body: [
      `Thank you for booking for ${b.school}. Our team will check the times and confirm the training with you.`,
      { facts: bookingFacts(b) },
    ],
    button: dashboard,
    note: "You can change this booking on your dashboard until we confirm it.",
  });

export const bookingForTeam = (b: Booking) =>
  render({
    subject: `${b.changed ? "Booking changed" : "New booking"}: ${b.school}`,
    preview: "Waiting for you to confirm a time.",
    title: b.changed ? "A school changed its booking" : "New training booking",
    body: [
      `${b.school}${b.place ? `, ${b.place}` : ""} is waiting for you to confirm a time.`,
      { facts: [["Booked by", b.bookedBy], ...bookingFacts(b)] },
    ],
    button: { label: "Open Training", url: page("/admin/training") },
  });

type Session = { school: string; start: string; meetLink: string | null };
const sessionFacts = (s: Session): Content["body"][number] => ({
  facts: [
    ["When", formatSession(s.start)],
    [
      "Google Meet",
      s.meetLink ?? "We'll add the link to your dashboard before the session.",
    ],
  ],
});

export const trainingConfirmed = (s: Session) =>
  render({
    subject: `Confirmed: ${TRAINING}, ${formatSlot(s.start)}`,
    preview: formatSession(s.start),
    title: "Your training is confirmed",
    body: [
      `The ${TRAINING} for ${s.school} is confirmed. It's a 1-hour live session for the teachers who will run the class.`,
      sessionFacts(s),
    ],
    button: dashboard,
    note: "Please share the time and the Meet link with every teacher who is joining.",
  });

export const trainingMoved = (s: Session) =>
  render({
    subject: `New time: ${TRAINING}, ${formatSlot(s.start)}`,
    preview: formatSession(s.start),
    title: "Your training has a new time",
    body: [
      `The ${TRAINING} for ${s.school} has moved. Please use this time instead of the earlier one.`,
      sessionFacts(s),
    ],
    button: dashboard,
  });

export const meetLinkAdded = (s: Session) =>
  render({
    subject: `Google Meet link for your training, ${formatSlot(s.start)}`,
    preview: formatSession(s.start),
    title: "Your Google Meet link",
    body: [
      `Here is the link for ${s.school}'s ${TRAINING}. The time hasn't changed.`,
      sessionFacts(s),
    ],
    button: dashboard,
  });

export const trainingCancelled = (s: {
  school: string;
  start: string | null;
}) =>
  render({
    subject: `Cancelled: your ${TRAINING}`,
    preview: "You can choose new times on your dashboard.",
    title: s.start
      ? "Your training is cancelled"
      : "Your training booking is cancelled",
    body: [
      s.start
        ? `The ${TRAINING} for ${s.school} on ${formatSession(s.start)} is cancelled.`
        : `The ${TRAINING} booking for ${s.school} is cancelled.`,
      "You can choose new times on your dashboard whenever you're ready.",
    ],
    button: dashboard,
  });

export const trainingReminder = (s: Session) =>
  render({
    subject: `Tomorrow: ${TRAINING}, ${formatSlot(s.start)}`,
    preview: formatSession(s.start),
    title: "Your training is tomorrow",
    body: [
      `A reminder that ${s.school}'s ${TRAINING} is tomorrow.`,
      sessionFacts(s),
    ],
    button: s.meetLink
      ? { label: "Open Google Meet", url: s.meetLink }
      : dashboard,
    note: "Please remind every teacher who is joining, and join a few minutes early to check your sound.",
  });

export const classDayReminder = (c: {
  school: string;
  day: Day;
  /** Documents open once the training is marked done. */
  documentsOpen: boolean;
}) =>
  render({
    subject: `In 2 days: your class day, ${formatClassDate(c.day.date)}`,
    preview: `${c.school} runs the class in 2 days.`,
    title: "Your class day is in 2 days",
    body: [
      `A reminder that ${c.school} runs the Label Padhega India class in 2 days.`,
      {
        facts: [
          ["Class day", formatClassDate(c.day.date)],
          ...(c.day.label
            ? ([["Classes", c.day.label]] as [string, string][])
            : []),
        ],
      },
      c.documentsOpen
        ? "Before the day: print the worksheets, read the teacher guidebook, and check the projector or TV and its sound. The documents are on your dashboard."
        : "Before the day: check the projector or TV and its sound.",
    ],
    button: dashboard,
    note: "Need to change the date? You can do it on your dashboard until the day before. On the day, please contact us.",
  });

export const documentsReady = (s: { school: string; folders: string[] }) =>
  render({
    subject: "Your class documents are ready",
    preview: "Download them from your dashboard.",
    title: "Your documents are ready",
    body: [
      `Thank you for joining the ${TRAINING}. The documents for ${s.school}'s class day are now open on your dashboard.`,
      { facts: [["Ready to download", s.folders]] },
    ],
    button: { label: "Open documents", url: page("/dashboard/documents") },
    note: "You'll need to log in with your school account.",
  });

export const testEmail = () =>
  render({
    subject: "Test email from Health in Schools",
    preview: "Emails are working.",
    title: "Emails are working",
    body: [
      "This is a test sent from Admin, Settings. If you can read it, the website can send emails to schools.",
    ],
    button: { label: "Open Settings", url: page("/admin/settings") },
  });

/** To Food Pharmer: something on the site broke (lib/alerts.ts). */
export const problemAlert = (p: {
  where: string;
  what: string;
  at: string;
  page?: string;
  code?: string;
}) =>
  renderEmail({
    subject: `Website problem: ${p.where}`,
    preview: p.what,
    title: "Something broke on the website",
    body: [
      "Someone using the Health in Schools site ran into a problem. Please forward this email to whoever looks after the website.",
      {
        facts: [
          ["When (IST)", formatSlot(p.at)],
          ["Part of the site", p.where],
          ...(p.page ? ([["Page", p.page]] as [string, string][]) : []),
          ["What happened", p.what],
          ...(p.code ? ([["Error code", p.code]] as [string, string][]) : []),
        ],
      },
    ],
    note: "You get at most one email a day about the same problem, even if it happens many times.",
    contact: { email: null, phone: null },
  });
