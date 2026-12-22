import { CalendarCheck, Clock, Video } from "lucide-react";
import { ButtonLink, buttonStyles } from "@/components/brand/button";
import { AcceptButton } from "@/components/training/accept-button";
import type { Training } from "@/lib/training-data";
import { addToCalendarUrl, formatSession, formatSlot } from "@/lib/training";

/**
 * Step 01 on the school dashboard. Changes with the training request:
 * nothing yet → book; requested → waiting; team suggested a time → accept;
 * confirmed → date, Meet link, add to calendar; completed → done.
 */
export function TrainingCard({ training }: { training: Training | null }) {
  const status = training?.status;

  if (!training || status === "cancelled") {
    return (
      <Shell title="Book teacher training">
        <p>
          Pick a few times that suit you for the 1-hour online session. Our team
          confirms one and sends a Google Meet link.
        </p>
        {status === "cancelled" && (
          <p className="text-ink-muted">
            Your last booking was cancelled. You can ask for new times.
          </p>
        )}
        <ButtonLink
          href="/dashboard/training"
          variant="mustard"
          className="justify-self-start"
        >
          Choose times
        </ButtonLink>
      </Shell>
    );
  }

  if (status === "requested") {
    return (
      <Shell title="Teacher training: request sent" icon={<Clock />}>
        <p>We&rsquo;ll confirm one of these times soon:</p>
        <ul className="grid gap-1">
          {training.proposed_slots.map((s) => (
            <li key={s} className="font-semibold text-ink">
              {formatSlot(s)}
            </li>
          ))}
        </ul>
        <a
          href="/dashboard/training"
          className={buttonStyles({
            variant: "link",
            className: "h-auto justify-self-start",
          })}
        >
          Change these times
        </a>
      </Shell>
    );
  }

  if (status === "team_proposed" && training.team_proposed_start) {
    return (
      <Shell
        title="Teacher training: does this time work?"
        icon={<Clock />}
        highlight
      >
        <p>
          Our team suggested{" "}
          <strong className="text-ink">
            {formatSession(training.team_proposed_start)}
          </strong>
          .
        </p>
        {training.team_message && (
          <p className="rounded-card bg-cream px-4 py-3 text-ink-soft">
            &ldquo;{training.team_message}&rdquo;
          </p>
        )}
        <div className="flex flex-wrap items-start gap-x-5 gap-y-3">
          <AcceptButton id={training.id} />
          <a
            href="/dashboard/training"
            className={buttonStyles({ variant: "link", className: "h-11" })}
          >
            Suggest other times
          </a>
        </div>
      </Shell>
    );
  }

  if (status === "confirmed" && training.confirmed_start) {
    return (
      <Shell title="Teacher training is booked" icon={<CalendarCheck />} done>
        <p className="font-display text-2xl font-medium text-ink">
          {formatSession(training.confirmed_start)}
        </p>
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
        </div>
        <p className="text-sm text-ink-muted">
          Need to change the time? Please contact us.
        </p>
      </Shell>
    );
  }

  return (
    <Shell title="Teacher training done" icon={<CalendarCheck />} done>
      <p>
        Thank you for joining the training
        {training.confirmed_start
          ? ` on ${formatSlot(training.confirmed_start).split(",").slice(0, 2).join(",")}`
          : ""}
        .
      </p>
    </Shell>
  );
}

function Shell({
  title,
  icon,
  highlight,
  done,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  highlight?: boolean;
  done?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={
        highlight
          ? "flex items-start gap-4 rounded-card border-2 border-mustard bg-mustard-wash p-5"
          : "flex items-start gap-4 rounded-card border border-line bg-paper p-5"
      }
    >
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
