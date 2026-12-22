import Link from "next/link";
import { TrainingActions } from "@/components/admin/training-actions";
import { dateTimeIST } from "@/lib/admin/csv";
import { isPostponed, type Training } from "@/lib/training-data";
import { formatSession, formatSlot, trainingStatusLabel } from "@/lib/training";
import { cn } from "@/lib/cn";

const tone: Record<string, string> = {
  requested: "bg-mustard-wash text-mustard-ink",
  team_proposed: "bg-cream text-ink-soft",
  confirmed: "bg-leaf/15 text-leaf-ink",
  completed: "bg-leaf text-paper",
  postponed: "bg-turmeric/25 text-ink",
  cancelled: "bg-ink/5 text-ink-muted line-through",
};

export function TrainingStatus({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone[status],
      )}
    >
      {trainingStatusLabel[status] ?? status}
    </span>
  );
}

/** One training request with everything the team needs to act on it. */
export function TrainingItem({
  training,
  school,
  requestedBy,
  google,
}: {
  training: Training;
  google: boolean;
  school?: { id: string; name: string; city: string } | null;
  requestedBy?: string | null;
}) {
  const t = training;
  return (
    <div className="grid gap-3 px-5 py-4">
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
          <p className="text-sm text-ink-muted">
            {school ? `${school.city} · ` : ""}
            {requestedBy
              ? `Asked by ${requestedBy}, `
              : t.requested_by
                ? "Asked "
                : "Booked by the team, "}
            {dateTimeIST(t.created_at)}
          </p>
        </div>
        <TrainingStatus status={isPostponed(t) ? "postponed" : t.status} />
      </div>

      {(t.status === "confirmed" || t.status === "completed") &&
        t.confirmed_start && (
          <div className="text-[15px]">
            <p className="font-semibold text-ink">
              {formatSession(t.confirmed_start)}
            </p>
            {isPostponed(t) && t.first_confirmed_start && (
              <p className="text-sm text-ink-muted">
                Moved from{" "}
                <span className="line-through">
                  {formatSlot(t.first_confirmed_start)}
                </span>
                {t.times_moved > 1 ? ` (moved ${t.times_moved} times)` : ""}
              </p>
            )}
            {t.meet_link ? (
              <a
                href={t.meet_link}
                target="_blank"
                rel="noreferrer"
                className="break-all text-ink-soft underline decoration-ink/30 underline-offset-4"
              >
                {t.meet_link}
              </a>
            ) : (
              t.status === "confirmed" && (
                <p className="font-medium text-chilli">No Meet link yet</p>
              )
            )}
          </div>
        )}

      {(t.status === "requested" || t.status === "team_proposed") &&
        t.proposed_slots.length > 0 && (
          <p className="text-[15px] text-ink-soft">
            School offered:{" "}
            <span className="text-ink">
              {t.proposed_slots.map(formatSlot).join(" · ")}
            </span>
          </p>
        )}

      {t.status === "confirmed" && t.invited_emails.length > 0 && (
        <p className="text-sm break-words text-ink-muted">
          Invite sent to {t.invited_emails.join(", ")}
        </p>
      )}

      {(t.teachers || t.notes) && (
        <p className="text-sm whitespace-pre-line text-ink-soft">
          {t.teachers ? `${t.teachers} teachers. ` : ""}
          {t.notes ? `“${t.notes}”` : ""}
        </p>
      )}

      <TrainingActions
        key={`${t.status}-${t.updated_at}`}
        training={t}
        google={google}
      />
    </div>
  );
}
