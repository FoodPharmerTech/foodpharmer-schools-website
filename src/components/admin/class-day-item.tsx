import Link from "next/link";
import { ClassDayActions } from "@/components/admin/class-day-actions";
import { cn } from "@/lib/cn";
import type { ClassDay } from "@/lib/class-days-data";
import { formatClassDate, whenLabel } from "@/lib/class-days";
import { todayIST } from "@/lib/training";

const tone: Record<string, string> = {
  today: "bg-mustard text-ink",
  upcoming: "bg-leaf/15 text-leaf-ink",
  check: "bg-chilli/10 text-chilli",
  held: "bg-leaf text-paper",
  cancelled: "bg-ink/5 text-ink-muted line-through",
};
const label: Record<string, string> = {
  today: "Today",
  upcoming: "Planned",
  check: "Date passed: held?",
  held: "Held",
  cancelled: "Cancelled",
};

export function classDayState(d: ClassDay, today = todayIST()) {
  if (d.status !== "scheduled") return d.status;
  if (d.class_date === today) return "today";
  return d.class_date < today ? "check" : "upcoming";
}

/** One class day with what the team can do with it. */
export function ClassDayItem({
  day,
  school,
}: {
  day: ClassDay;
  school?: { id: string; name: string; city: string } | null;
}) {
  const state = classDayState(day);
  return (
    <div className="grid gap-2 px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0">
          {school && (
            <Link
              href={`/admin/schools/${school.id}`}
              className="font-semibold text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink"
            >
              {school.name}
            </Link>
          )}
          <p
            className={
              school ? "text-[15px] text-ink" : "font-semibold text-ink"
            }
          >
            {formatClassDate(day.class_date)}
            {day.status === "scheduled" && (
              <span className="font-normal text-ink-muted">
                {" "}
                · {whenLabel(day.class_date)}
              </span>
            )}
          </p>
          <p className="text-sm text-ink-muted">
            {[
              day.label,
              school?.city,
              day.source === "team"
                ? "Added by the team"
                : "Chosen by the school",
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {day.times_moved > 0 && day.first_date && (
            <p className="text-sm text-ink-muted">
              Moved from{" "}
              <span className="line-through">
                {formatClassDate(day.first_date)}
              </span>
            </p>
          )}
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
            tone[state],
          )}
        >
          {label[state]}
        </span>
      </div>
      <ClassDayActions
        key={`${day.status}-${day.class_date}-${day.label}`}
        day={day}
      />
    </div>
  );
}
