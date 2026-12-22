import { CalendarDays, Check, Lock } from "lucide-react";
import { ButtonLink } from "@/components/brand/button";
import type { ClassDay } from "@/lib/class-days-data";
import { formatClassDate, whenLabel } from "@/lib/class-days";
import { todayIST } from "@/lib/training";

/** Step 02 on the school dashboard. */
export function ClassDaysCard({
  days,
  trainingBooked,
}: {
  days: ClassDay[];
  trainingBooked: boolean;
}) {
  const today = todayIST();
  const planned = days.filter((d) => d.status === "scheduled");
  const held = days.filter((d) => d.status === "held");

  return (
    <div className="flex items-start gap-4 rounded-card border border-line bg-paper p-5">
      <span className="font-sans text-sm text-mustard-ink tabular-nums">
        02
      </span>
      <div className="grid flex-1 gap-3 text-[15px] text-ink-soft">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-2 font-semibold text-ink [&_svg]:size-4.5">
            {planned.length + held.length > 0 && (
              <CalendarDays aria-hidden className="text-leaf-ink" />
            )}
            {planned.length + held.length > 0
              ? "Your class days"
              : "Choose your class day"}
          </p>
          {!trainingBooked && (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-ink-muted">
              <Lock aria-hidden className="size-3.5" /> After training is booked
            </span>
          )}
        </div>

        {planned.length + held.length === 0 && (
          <p>
            Pick the day the class watches the 30-minute video, then does 30
            minutes of activities. You can add up to 5 days if different
            sections have their class on different days.
          </p>
        )}

        {(planned.length > 0 || held.length > 0) && (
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
                  {d.label && (
                    <span className="text-ink-soft"> · {d.label}</span>
                  )}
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
        )}

        {trainingBooked && (
          <ButtonLink
            href="/dashboard/class-days"
            variant={planned.length + held.length ? "outline" : "mustard"}
            className="justify-self-start"
          >
            {planned.length + held.length
              ? "Add or change class days"
              : "Choose class day"}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
