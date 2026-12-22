"use client";

import { type FormEvent, useState, useTransition } from "react";
import {
  saveTeamClassDay,
  setClassDayStatus,
  type ClassDayResult,
} from "@/app/actions/class-days";
import { Button } from "@/components/brand/button";
import { Field, Notice, TextInput } from "@/components/forms/fields";
import { LABEL_MAX } from "@/lib/class-days";
import { todayIST } from "@/lib/training";

type Day = {
  id: string;
  class_date: string;
  label: string | null;
  status: string;
};

/** What the team can do with one class day. */
export function ClassDayActions({ day }: { day: Day }) {
  const [editing, setEditing] = useState(false);
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();
  const run = (fn: () => Promise<ClassDayResult>) =>
    start(async () => {
      setError(undefined);
      const r = await fn();
      if (!r.ok) setError(r.error);
    });
  const today = todayIST();

  if (editing)
    return (
      <DayForm
        day={day}
        onDone={() => setEditing(false)}
        submitLabel="Save new date"
        note="The school sees the new date on their dashboard straight away."
      />
    );

  return (
    <div className="grid gap-2">
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {day.status === "scheduled" ? (
          <>
            <Small onClick={() => setEditing(true)} disabled={busy}>
              Change date
            </Small>
            {day.class_date <= today && (
              <Small
                disabled={busy}
                onClick={() => run(() => setClassDayStatus(day.id, "held"))}
              >
                Mark as held
              </Small>
            )}
            <Small
              danger
              disabled={busy}
              onClick={() =>
                window.confirm("Cancel this class day?") &&
                run(() => setClassDayStatus(day.id, "cancelled"))
              }
            >
              Cancel class day
            </Small>
          </>
        ) : (
          <Small
            disabled={busy}
            onClick={() => run(() => setClassDayStatus(day.id, "scheduled"))}
          >
            {day.status === "held" ? "Undo: not held" : "Put back as planned"}
          </Small>
        )}
      </div>
    </div>
  );
}

/** Team adds a class day for a school. */
export function AddClassDay({ schoolId }: { schoolId: string }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <Button
        variant="outline"
        className="justify-self-start"
        onClick={() => setOpen(true)}
      >
        Add a class day
      </Button>
    );
  return (
    <DayForm
      schoolId={schoolId}
      onDone={() => setOpen(false)}
      submitLabel="Add class day"
    />
  );
}

function DayForm({
  day,
  schoolId,
  onDone,
  submitLabel,
  note,
}: {
  day?: Day;
  schoolId?: string;
  onDone: () => void;
  submitLabel: string;
  note?: string;
}) {
  const [date, setDate] = useState(day?.class_date ?? "");
  const [label, setLabel] = useState(day?.label ?? "");
  const [error, setError] = useState<string>();
  const [busy, start] = useTransition();
  const id = day?.id ?? `new-${schoolId}`;

  function submit(e: FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveTeamClassDay({ id: day?.id, schoolId, date, label });
      if (r.ok) onDone();
      else setError(r.error);
    });
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-4 rounded-card border border-line bg-cream/60 p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`tcd-date-${id}`} label="Date">
          <TextInput
            id={`tcd-date-${id}`}
            type="date"
            min={todayIST()}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError(undefined);
            }}
          />
        </Field>
        <Field id={`tcd-label-${id}`} label="Classes or sections" optional>
          <TextInput
            id={`tcd-label-${id}`}
            maxLength={LABEL_MAX}
            placeholder="e.g. Class 6 A and B"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </Field>
      </div>
      {note && <p className="text-sm text-ink-muted">{note}</p>}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="ink" disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </Button>
        <Button variant="outline" onClick={onDone} disabled={busy}>
          Back
        </Button>
      </div>
    </form>
  );
}

function Small({
  danger,
  ...props
}: React.ComponentProps<"button"> & { danger?: boolean }) {
  return (
    <button
      type="button"
      className={
        danger
          ? "font-semibold text-chilli underline decoration-chilli/30 underline-offset-4 hover:decoration-chilli disabled:opacity-50"
          : "font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink disabled:opacity-50"
      }
      {...props}
    />
  );
}
