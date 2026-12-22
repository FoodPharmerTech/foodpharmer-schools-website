"use client";

import { Pencil, Plus, X } from "lucide-react";
import { type FormEvent, useState, useTransition } from "react";
import {
  removeSchoolClassDay,
  saveSchoolClassDay,
} from "@/app/actions/class-days";
import { Button } from "@/components/brand/button";
import {
  Field,
  Notice,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import {
  LABEL_MAX,
  MAX_CLASS_DAYS,
  earliestClassDate,
  formatClassDate,
  schoolCanEdit,
  schoolDateProblem,
  whenLabel,
} from "@/lib/class-days";
import { addDays, todayIST } from "@/lib/training";

type Day = {
  id: string;
  class_date: string;
  label: string | null;
  times_moved: number;
  first_date: string | null;
};

/** School staff add, change and remove their class days. */
export function ClassDaysManager({
  days,
  trainingDate,
}: {
  days: Day[];
  trainingDate: string;
}) {
  const [editing, setEditing] = useState<string | "new" | null>(
    days.length ? null : "new",
  );
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();

  function remove(d: Day) {
    if (
      !window.confirm(
        `Remove the class day on ${formatClassDate(d.class_date)}?`,
      )
    )
      return;
    start(async () => {
      const r = await removeSchoolClassDay(d.id);
      setError(r.ok ? undefined : r.error);
    });
  }

  return (
    <div className="grid gap-4">
      {days.length > 0 && (
        <ul className="grid gap-3">
          {days.map((d) =>
            editing === d.id ? (
              <li key={d.id}>
                <DayForm
                  day={d}
                  trainingDate={trainingDate}
                  onDone={() => setEditing(null)}
                />
              </li>
            ) : (
              <li
                key={d.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-paper p-4"
              >
                <span>
                  <span className="block font-semibold text-ink">
                    {formatClassDate(d.class_date)}
                    <span className="font-normal text-ink-muted">
                      {" "}
                      · {whenLabel(d.class_date)}
                    </span>
                  </span>
                  {d.label && (
                    <span className="block text-ink-soft">{d.label}</span>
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
                {schoolCanEdit(d.class_date) ? (
                  <span className="flex gap-4 text-sm">
                    <button
                      type="button"
                      disabled={busy || editing !== null}
                      onClick={() => setEditing(d.id)}
                      className="inline-flex items-center gap-1 font-semibold text-ink underline decoration-ink/30 underline-offset-4 disabled:opacity-50"
                    >
                      <Pencil aria-hidden className="size-3.5" /> Change
                    </button>
                    {days.length > 1 && (
                      <button
                        type="button"
                        disabled={busy || editing !== null}
                        onClick={() => remove(d)}
                        className="inline-flex items-center gap-1 font-semibold text-chilli underline decoration-chilli/30 underline-offset-4 disabled:opacity-50"
                      >
                        <X aria-hidden className="size-3.5" /> Remove
                      </button>
                    )}
                  </span>
                ) : (
                  <span className="text-sm text-ink-muted">
                    To change it, please contact us.
                  </span>
                )}
              </li>
            ),
          )}
        </ul>
      )}

      {error && <Notice tone="error">{error}</Notice>}

      {editing === "new" ? (
        <DayForm
          trainingDate={trainingDate}
          onDone={() => setEditing(null)}
          canCancel={days.length > 0}
        />
      ) : (
        editing === null &&
        (days.length < MAX_CLASS_DAYS ? (
          <Button
            variant="outline"
            className="justify-self-start"
            onClick={() => setEditing("new")}
          >
            <Plus aria-hidden className="size-4" /> Add another class day
          </Button>
        ) : (
          <p className="text-sm text-ink-muted">
            You&rsquo;ve planned {MAX_CLASS_DAYS} class days, the most for now.
            Please contact us if you need more.
          </p>
        ))
      )}
    </div>
  );
}

function DayForm({
  day,
  trainingDate,
  onDone,
  canCancel = true,
}: {
  day?: Day;
  trainingDate: string;
  onDone: () => void;
  canCancel?: boolean;
}) {
  const [date, setDate] = useState(day?.class_date ?? "");
  const [label, setLabel] = useState(day?.label ?? "");
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [busy, start] = useTransition();
  const id = day?.id ?? "new";

  function submit(e: FormEvent) {
    e.preventDefault();
    const problem = schoolDateProblem(date, trainingDate);
    setError(problem);
    if (problem) {
      document.getElementById(`cd-date-${id}`)?.focus();
      return;
    }
    start(async () => {
      const r = await saveSchoolClassDay({ id: day?.id, date, label });
      if (r.ok) onDone();
      else {
        setError(r.errors?.date);
        setFormError(r.errors?.date ? undefined : r.error);
      }
    });
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-4 rounded-card border border-line bg-cream/60 p-4 sm:p-5"
    >
      <p className="font-semibold text-ink">
        {day ? "Change this class day" : "Add a class day"}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`cd-date-${id}`} label="Date" error={error}>
          <TextInput
            id={`cd-date-${id}`}
            type="date"
            min={earliestClassDate(trainingDate)}
            max={addDays(todayIST(), 365)}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError(undefined);
            }}
            {...describedBy(`cd-date-${id}`, { error })}
          />
        </Field>
        <Field
          id={`cd-label-${id}`}
          label="Which classes or sections?"
          optional
        >
          <TextInput
            id={`cd-label-${id}`}
            maxLength={LABEL_MAX}
            placeholder="e.g. Class 6 A and B"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
        </Field>
      </div>
      {formError && <Notice tone="error">{formError}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" variant="mustard" disabled={busy}>
          {busy ? "Saving…" : day ? "Save change" : "Save class day"}
        </Button>
        {canCancel && (
          <Button variant="outline" onClick={onDone} disabled={busy}>
            Back
          </Button>
        )}
      </div>
    </form>
  );
}
