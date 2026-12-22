import { CalendarCheck, CalendarDays, Check, Clock, Video } from "lucide-react";
import type { ReactNode } from "react";
import { ButtonLink, buttonStyles } from "@/components/brand/button";
import type { Training } from "@/lib/training-data";
import type { ClassDay } from "@/lib/class-days-data";
import { formatClassDate, whenLabel } from "@/lib/class-days";
import {
  addToCalendarUrl,
  formatSession,
  formatSlot,
  todayIST,
} from "@/lib/training";

export const TRAINING_NAME = "Teacher's Training Session";

/**
 * Step 01 on the school dashboard: the Teacher's Training Session and the
 * class days, booked together. Changes with the booking: nothing yet → book;
 * requested → waiting; confirmed → date, Meet link, add to calendar (and
 * "moved from" if it was postponed); completed → done. Class days show
 * under the training in every state once chosen.
 */
export function TrainingCard({
  training,
  classDays = [],
}: {
  training: Training | null;
  classDays?: ClassDay[];
}) {
  const status = training?.status;
  const planned = classDays.filter((d) => d.status === "scheduled");
  const held = classDays.filter((d) => d.status === "held");

  if (!training || status === "cancelled") {
    return (
      <Shell title={`Book your ${TRAINING_NAME} and class day`}>
        <p>
          Choose both together so your school&rsquo;s place is fixed: a few
          times for the 1-hour online training, then the day your class runs the
          session after it. Our team confirms the training time and sends a
          Google Meet link.
        </p>
        {status === "cancelled" && (
          <p className="text-ink-muted">
            Your last booking was cancelled. You can book again.
          </p>
        )}
        <ButtonLink
          href="/dashboard/training"
          variant="mustard"
          className="justify-self-start"
        >
          Book now
        </ButtonLink>
      </Shell>
    );
  }

  if (status === "requested" || status === "team_proposed") {
    return (
      <Shell title="Booking sent" icon={<Clock />}>
        <Part title={TRAINING_NAME}>
          <p>We&rsquo;ll confirm one of these times soon:</p>
          <ul className="grid gap-1">
            {training.proposed_slots.map((s) => (
              <li key={s} className="font-semibold text-ink">
                {formatSlot(s)}
              </li>
            ))}
          </ul>
        </Part>
        {planned.length > 0 ? (
          <ClassDays planned={planned} held={held} />
        ) : (
          <Part title="Class day">
            <p className="font-medium text-chilli">
              Please add your class day to finish booking.
            </p>
          </Part>
        )}
        {planned.length > 0 ? (
          <a
            href="/dashboard/training"
            className={buttonStyles({
              variant: "link",
              className: "h-auto justify-self-start",
            })}
          >
            Change this booking
          </a>
        ) : (
          <ButtonLink
            href="/dashboard/training"
            variant="mustard"
            className="justify-self-start"
          >
            Add class day
          </ButtonLink>
        )}
      </Shell>
    );
  }

  if (status === "confirmed" && training.confirmed_start) {
    const moved =
      training.times_moved > 0 && training.first_confirmed_start
        ? training.first_confirmed_start
        : null;
    return (
      <Shell
        title={
          moved
            ? `${TRAINING_NAME} has a new time`
            : `${TRAINING_NAME} is booked`
        }
        icon={<CalendarCheck />}
        done
      >
        <p className="font-display text-2xl font-medium text-ink">
          {formatSession(training.confirmed_start)}
        </p>
        {moved && (
          <p className="text-ink-muted">
            Moved from <span className="line-through">{formatSlot(moved)}</span>
          </p>
        )}
        {training.meet_link ? (
          <p className="break-all">
            Join on Google Meet:{" "}
            <a
              href={training.meet_link}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-ink underline underline-offset-4"
            >
              {training.meet_link.replace(/^https:\/\//, "")}
            </a>
          </p>
        ) : (
          <p>We&rsquo;ll add the Google Meet link here before the session.</p>
        )}
        {training.google_event_id && (
          <p className="text-sm text-ink-muted">
            A Google Calendar invite has been emailed to your school.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {training.meet_link && (
            <a
              href={training.meet_link}
              target="_blank"
              rel="noreferrer"
              className={buttonStyles({ variant: "mustard" })}
            >
              <Video aria-hidden className="size-4" /> Open Google Meet
            </a>
          )}
          {!training.google_event_id && (
            <a
              href={addToCalendarUrl(
                training.confirmed_start,
                training.meet_link,
              )}
              target="_blank"
              rel="noreferrer"
              className={buttonStyles({ variant: "outline" })}
            >
              Add to Google Calendar
            </a>
          )}
        </div>
        <p className="text-sm text-ink-muted">
          Need to change the training time? Please contact us.
        </p>
        <ClassDaysPart planned={planned} held={held} />
      </Shell>
    );
  }

  return (
    <Shell title={`${TRAINING_NAME} done`} icon={<CalendarCheck />} done>
      <p>
        Thank you for joining the training
        {training.confirmed_start
          ? ` on ${formatSlot(training.confirmed_start).split(",").slice(0, 2).join(",")}`
          : ""}
        .
      </p>
      <ClassDaysPart planned={planned} held={held} />
    </Shell>
  );
}

/** Class days once training is booked: list plus a way to change them. */
function ClassDaysPart({
  planned,
  held,
}: {
  planned: ClassDay[];
  held: ClassDay[];
}) {
  if (!planned.length && !held.length)
    return (
      <div className="grid gap-3 border-t border-line pt-4">
        <p className="font-semibold text-ink">Class day</p>
        <p className="font-medium text-chilli">Please choose your class day.</p>
        <ButtonLink
          href="/dashboard/class-days"
          variant="mustard"
          className="justify-self-start"
        >
          Choose class day
        </ButtonLink>
      </div>
    );
  return (
    <>
      <ClassDays planned={planned} held={held} />
      {planned.length > 0 && (
        <a
          href="/dashboard/class-days"
          className={buttonStyles({
            variant: "link",
            className: "h-auto justify-self-start",
          })}
        >
          Change or add class days
        </a>
      )}
    </>
  );
}

function ClassDays({
  planned,
  held,
}: {
  planned: ClassDay[];
  held: ClassDay[];
}) {
  const today = todayIST();
  return (
    <Part
      title={planned.length + held.length > 1 ? "Class days" : "Class day"}
      icon={<CalendarDays aria-hidden className="size-4 text-leaf-ink" />}
    >
      <ul className="grid gap-2">
        {planned.map((d) => (
          <li
            key={d.id}
            className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 rounded-card bg-cream/60 px-4 py-3"
          >
            <span>
              <span className="font-semibold text-ink">
                {formatClassDate(d.class_date)}
              </span>
              {d.label && <span> · {d.label}</span>}
              {d.times_moved > 0 && d.first_date && (
                <span className="block text-sm text-ink-muted">
                  Moved from{" "}
                  <span className="line-through">
                    {formatClassDate(d.first_date)}
                  </span>
                </span>
              )}
            </span>
            <span
              className={
                d.class_date === today
                  ? "text-sm font-semibold text-leaf-ink"
                  : "text-sm text-ink-muted"
              }
            >
              {d.class_date < today ? "Passed" : whenLabel(d.class_date)}
            </span>
          </li>
        ))}
        {held.map((d) => (
          <li
            key={d.id}
            className="flex flex-wrap items-baseline justify-between gap-x-3 px-4 py-1 text-ink-muted"
          >
            <span>
              {formatClassDate(d.class_date)}
              {d.label ? ` · ${d.label}` : ""}
            </span>
            <span className="inline-flex items-center gap-1 text-sm text-leaf-ink">
              <Check aria-hidden className="size-4" /> Done
            </span>
          </li>
        ))}
      </ul>
    </Part>
  );
}

function Part({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2 border-t border-line pt-4">
      <p className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink-muted uppercase">
        {icon}
        {title}
      </p>
      {children}
    </div>
  );
}

function Shell({
  title,
  icon,
  done,
  children,
}: {
  title: string;
  icon?: ReactNode;
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 rounded-card border border-line bg-paper p-5">
      <span className="font-sans text-sm text-mustard-ink tabular-nums">
        01
      </span>
      <div className="grid flex-1 gap-3 text-[15px] text-ink-soft">
        <p className="flex items-center gap-2 font-semibold text-ink [&_svg]:size-4.5">
          {icon && (
            <span className={done ? "text-leaf-ink" : "text-mustard-ink"}>
              {icon}
            </span>
          )}
          {title}
        </p>
        {children}
      </div>
    </div>
  );
}
