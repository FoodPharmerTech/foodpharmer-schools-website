import "server-only";
import { reportProblem } from "@/lib/alerts";
import { DOC_FOLDERS } from "@/lib/docs";
import { allDocs, docsUnlocked } from "@/lib/docs-data";
import type { Email } from "@/lib/email/layout";
import { type SendResult, sendEmail, sendOnce } from "@/lib/email/send";
import * as t from "@/lib/email/templates";
import { schoolContacts, teamEmails } from "@/lib/school-contacts";

/**
 * When each email goes out, and to whom. None of these throw: email must
 * never stop a booking or a confirmation.
 *
 * Google Calendar already emails the school when a session is confirmed,
 * moved or cancelled, so the caller sends ours only when Google didn't.
 */

async function safely<T extends string>(
  kind: string,
  fn: () => Promise<T>,
): Promise<T | "failed"> {
  try {
    return await fn();
  } catch (e) {
    reportProblem(`email ${kind}`, e);
    return "failed";
  }
}

/** Booking received or changed: the school, and Food Pharmer's team. */
export async function emailBooking(
  schoolId: string,
  bookedBy: { id: string; name: string },
  booking: Omit<t.Booking, "school" | "place" | "bookedBy">,
) {
  await safely("booking", async () => {
    const school = await schoolContacts(schoolId, bookedBy.id);
    const b = {
      ...booking,
      school: school.name,
      place: school.place,
      bookedBy: bookedBy.name,
    };
    await Promise.all([
      sendEmail(school.emails, t.bookingReceived(b), "booking-received"),
      sendEmail(teamEmails(), t.bookingForTeam(b), "booking-team"),
    ]);
    return "done";
  });
}

/** Confirmed, moved, Meet link added, or cancelled: the school. */
export function emailTraining(
  what: "confirmed" | "moved" | "link" | "cancelled",
  training: {
    schoolId: string;
    bookedBy: string | null;
    start: string | null;
    meetLink: string | null;
  },
): Promise<SendResult> {
  return safely(`training-${what}`, async () => {
    const { name, emails } = await schoolContacts(
      training.schoolId,
      training.bookedBy,
    );
    const { start, meetLink } = training;
    let email: Email;
    if (what === "cancelled")
      email = t.trainingCancelled({ school: name, start });
    else {
      if (!start) return "skipped";
      const make = {
        confirmed: t.trainingConfirmed,
        moved: t.trainingMoved,
        link: t.meetLinkAdded,
      }[what];
      email = make({ school: name, start, meetLink });
    }
    return sendEmail(emails, email, `training-${what}`);
  });
}

/**
 * Documents ready, once per training. Waits until the team has uploaded
 * something: the daily job calls this again for trainings already done.
 */
export function emailDocumentsReady(training: {
  id: string;
  schoolId: string;
  bookedBy: string | null;
}) {
  return safely("documents-ready", async () => {
    const [docs, open] = await Promise.all([
      allDocs(),
      docsUnlocked(training.schoolId),
    ]);
    const folders = DOC_FOLDERS.filter((f) =>
      docs.some((d) => d.folder === f.key),
    ).map((f) => f.title);
    if (!open || !folders.length) return "skipped";
    const { name, emails } = await schoolContacts(
      training.schoolId,
      training.bookedBy,
    );
    return sendOnce(
      `documents-ready:${training.id}`,
      training.schoolId,
      emails,
      t.documentsReady({ school: name, folders }),
      "documents-ready",
    );
  });
}
