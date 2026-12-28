"use client";

import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { requestTraining } from "@/app/actions/training";
import { Button } from "@/components/brand/button";
import { ClassPicker } from "@/components/class-days/class-picker";
import {
  Field,
  Notice,
  Select,
  TextArea,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import {
  LABEL_MAX,
  MAX_CLASS_DAYS,
  bookingDayProblem,
  earliestClassDate,
  lastSlotDate,
} from "@/lib/class-days";
import { NO_CLASSES } from "@/lib/classes";
import {
  MAX_SLOTS,
  SCHOOL_DAYS_AHEAD,
  addDays,
  earliestSchoolDate,
  schoolSlotProblem,
  startTimes,
  todayIST,
} from "@/lib/training";

type Slot = { date: string; time: string };
type Day = { date: string; label: string; classes: number[] };
const NEW_DAY: Day = { date: "", label: "", classes: [] };

function focusField(key: string | undefined) {
  if (!key) return;
  const id =
    key === "teachers"
      ? "tr-teachers"
      : key.startsWith("day-")
        ? `tr-day-${key.slice(4)}`
        : key.startsWith("classes-")
          ? `tr-${key}`
          : `tr-date-${key.slice(5)}`;
  document.getElementById(id)?.focus();
}

function without(errors: Record<string, string>, key: string) {
  const next = { ...errors };
  delete next[key];
  return next;
}

/**
 * School staff book in one go: 1 to 3 times for the 1-hour online training,
 * and 1 to 5 class days after it.
 */
export function TrainingForm({
  initial,
}: {
  initial?: { slots: Slot[]; teachers: string; notes: string; days: Day[] };
}) {
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>(
    initial?.slots.length ? initial.slots : [{ date: "", time: "" }],
  );
  const [days, setDays] = useState<Day[]>(
    initial?.days.length ? initial.days : [NEW_DAY],
  );
  const [teachers, setTeachers] = useState(initial?.teachers ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();
  const [busy, start] = useTransition();
  const min = earliestSchoolDate();
  const max = addDays(todayIST(), 365);

  const lastTraining = lastSlotDate(slots);
  const dayMin = earliestClassDate(lastTraining);
  const setDay = (i: number, patch: Partial<Day>) => {
    setDays((d) => d.map((x, j) => (j === i ? { ...x, ...patch } : x)));
    setErrors((e) => without(e, `${patch.classes ? "classes" : "day"}-${i}`));
    setFormError(undefined);
  };

  const setSlot = (i: number, patch: Partial<Slot>) => {
    setSlots((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
    setErrors((e) => without(e, `slot-${i}`));
    setFormError(undefined);
  };

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    slots.forEach((s, i) => {
      const p = schoolSlotProblem(s.date, s.time);
      if (p) found[`slot-${i}`] = p;
    });
    const keys = slots.map((s) => `${s.date} ${s.time}`);
    keys.forEach((k, i) => {
      if (keys.indexOf(k) !== i && !found[`slot-${i}`])
        found[`slot-${i}`] = "You've chosen this time already.";
    });
    days.forEach((d, i) => {
      const p = bookingDayProblem(d.date, lastTraining);
      if (p) found[`day-${i}`] = p;
      if (!d.classes.length) found[`classes-${i}`] = NO_CLASSES;
    });
    const dates = days.map((d) => d.date);
    dates.forEach((d, i) => {
      if (d && dates.indexOf(d) !== i && !found[`day-${i}`])
        found[`day-${i}`] =
          "You've chosen this date already. Add all the classes to one day.";
    });
    if (teachers && !/^\d{1,3}$/.test(teachers.trim()))
      found.teachers = "Please enter a number, e.g. 6.";
    setErrors(found);
    if (Object.keys(found).length) {
      focusField(Object.keys(found)[0]);
      return;
    }
    start(async () => {
      const r = await requestTraining({
        slots,
        teachers,
        notes,
        classDays: days,
      });
      if (!r.ok) {
        setErrors(r.errors ?? {});
        setFormError(r.errors ? undefined : r.error);
        if (r.errors) focusField(Object.keys(r.errors)[0]);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <fieldset className="grid gap-4">
        <legend className="mb-1 font-display text-xl font-medium text-ink">
          1. Teacher&rsquo;s Training Session
        </legend>
        <p className="-mt-2 text-sm text-ink-muted">
          Offer up to {MAX_SLOTS} options, at least {SCHOOL_DAYS_AHEAD} days
          from today, between 9 am and 6 pm. The session lasts 1 hour. All times
          are Indian time (IST).
        </p>
        {slots.map((s, i) => {
          const error = errors[`slot-${i}`];
          return (
            <div
              key={i}
              className="grid gap-2 rounded-card border border-line bg-cream/50 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink-soft">
                  Option {i + 1}
                </span>
                {slots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSlots((x) => x.filter((_, j) => j !== i));
                      setErrors({});
                    }}
                    className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"
                  >
                    <X aria-hidden className="size-4" /> Remove
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor={`tr-date-${i}`} className="text-sm">
                    Date
                  </label>
                  <TextInput
                    id={`tr-date-${i}`}
                    type="date"
                    min={min}
                    max={max}
                    value={s.date}
                    onChange={(e) => setSlot(i, { date: e.target.value })}
                    {...describedBy(`tr-slot-${i}`, { error })}
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor={`tr-time-${i}`} className="text-sm">
                    Start time
                  </label>
                  <Select
                    id={`tr-time-${i}`}
                    placeholder="Choose a time"
                    options={startTimes}
                    value={s.time}
                    onChange={(e) => setSlot(i, { time: e.target.value })}
                    {...describedBy(`tr-slot-${i}`, { error })}
                  />
                </div>
              </div>
              {error && (
                <p
                  id={`tr-slot-${i}-error`}
                  className="text-sm font-medium text-chilli"
                >
                  {error}
                </p>
              )}
            </div>
          );
        })}
        {slots.length < MAX_SLOTS && (
          <Button
            variant="outline"
            className="justify-self-start"
            onClick={() => setSlots((x) => [...x, { date: "", time: "" }])}
          >
            <Plus aria-hidden className="size-4" /> Add another option
          </Button>
        )}
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-1 font-display text-xl font-medium text-ink">
          2. Class day
        </legend>
        <p className="-mt-2 text-sm text-ink-muted">
          The day your class watches the 30-minute video, then does 30 minutes
          of activities. Choose a day after your training dates. If classes have
          it on different days, add up to {MAX_CLASS_DAYS} days.
        </p>
        {days.map((d, i) => {
          const error = errors[`day-${i}`];
          return (
            <div
              key={i}
              className="grid gap-2 rounded-card border border-line bg-cream/50 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink-soft">
                  Class day {days.length > 1 ? i + 1 : ""}
                </span>
                {days.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setDays((x) => x.filter((_, j) => j !== i));
                      setErrors({});
                    }}
                    className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-ink"
                  >
                    <X aria-hidden className="size-4" /> Remove
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <label htmlFor={`tr-day-${i}`} className="text-sm">
                    Date
                  </label>
                  <TextInput
                    id={`tr-day-${i}`}
                    type="date"
                    min={dayMin}
                    max={max}
                    value={d.date}
                    onChange={(e) => setDay(i, { date: e.target.value })}
                    {...describedBy(`tr-dayx-${i}`, { error })}
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor={`tr-label-${i}`} className="text-sm">
                    Sections <span className="text-ink-muted">(optional)</span>
                  </label>
                  <TextInput
                    id={`tr-label-${i}`}
                    maxLength={LABEL_MAX}
                    placeholder="e.g. 6 A and 6 B"
                    value={d.label}
                    onChange={(e) => setDay(i, { label: e.target.value })}
                  />
                </div>
              </div>
              {error && (
                <p
                  id={`tr-dayx-${i}-error`}
                  className="text-sm font-medium text-chilli"
                >
                  {error}
                </p>
              )}
              <div className="mt-2">
                <ClassPicker
                  id={`tr-classes-${i}`}
                  value={d.classes}
                  onChange={(classes) => setDay(i, { classes })}
                  error={errors[`classes-${i}`]}
                />
              </div>
            </div>
          );
        })}
        {days.length < MAX_CLASS_DAYS && (
          <Button
            variant="outline"
            className="justify-self-start"
            onClick={() => setDays((x) => [...x, NEW_DAY])}
          >
            <Plus aria-hidden className="size-4" /> Add another class day
          </Button>
        )}
      </fieldset>

      <Field
        id="tr-teachers"
        label="How many teachers will join?"
        optional
        error={errors.teachers}
      >
        <TextInput
          id="tr-teachers"
          inputMode="numeric"
          placeholder="e.g. 6"
          className="max-w-40"
          value={teachers}
          onChange={(e) => {
            setTeachers(e.target.value);
            setErrors((e) => without(e, "teachers"));
          }}
          {...describedBy("tr-teachers", { error: errors.teachers })}
        />
      </Field>

      <Field id="tr-notes" label="Anything we should know?" optional>
        <TextArea
          id="tr-notes"
          placeholder="e.g. We'd prefer the session in Hindi."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </Field>

      {formError && <Notice tone="error">{formError}</Notice>}

      <Button
        type="submit"
        variant="mustard"
        size="lg"
        className="justify-self-start"
        disabled={busy}
      >
        {busy ? "Booking…" : "Book training and class day"}
      </Button>
    </form>
  );
}
