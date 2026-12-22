"use client";

import { type FormEvent, type ReactNode, useState, useTransition } from "react";
import {
  closeTraining,
  confirmTraining,
  saveMeetLink,
  type TrainingResult,
} from "@/app/actions/training";
import { Button } from "@/components/brand/button";
import { Field, Notice, TextInput } from "@/components/forms/fields";
import type { Training } from "@/lib/training-data";
import { formatSlot, splitIST, todayIST } from "@/lib/training";

type Mode =
  | {
      kind: "confirm";
      date: string;
      time: string;
      fixed: boolean;
      change?: boolean;
    }
  | { kind: "link" };

const MEET_HINT =
  "Create a meeting in Google Calendar or at meet.google.com, then paste its link. You can add it later.";

/**
 * What the team can do with one training request. Times the school offered
 * can be confirmed with one tap; any other time can be confirmed or
 * suggested to the school.
 */
export function TrainingActions({
  training,
  google,
}: {
  training: Training;
  google: boolean;
}) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const status = training.status;
  const open = ["requested", "team_proposed", "confirmed"].includes(status);
  if (!open) return null;

  const run = (fn: () => Promise<TrainingResult>, after?: () => void) =>
    start(async () => {
      setError(undefined);
      setNotice(undefined);
      const r = await fn();
      if (!r.ok) setError(r.error);
      else {
        setMode(null);
        setNotice(r.notice);
        after?.();
      }
    });

  const offered = status === "confirmed" ? [] : training.proposed_slots;

  return (
    <div className="grid gap-3">
      {offered.length > 0 && !mode && (
        <div className="flex flex-wrap gap-2">
          {offered.map((iso) => (
            <Button
              key={iso}
              variant="outline"
              className="h-auto min-h-11 py-2 whitespace-normal"
              onClick={() =>
                setMode({ kind: "confirm", ...splitIST(iso), fixed: true })
              }
            >
              Confirm {formatSlot(iso)}
            </Button>
          ))}
        </div>
      )}

      {mode?.kind === "confirm" && (
        <ConfirmForm
          mode={mode}
          google={google}
          meetLink={training.meet_link ?? ""}
          busy={busy}
          onCancel={() => {
            setMode(null);
            setError(undefined);
          }}
          onSubmit={(v) =>
            run(() => confirmTraining({ id: training.id, ...v }))
          }
        />
      )}

      {mode?.kind === "link" && (
        <LinkForm
          value={training.meet_link ?? ""}
          busy={busy}
          onCancel={() => setMode(null)}
          onSubmit={(link) => run(() => saveMeetLink(training.id, link))}
        />
      )}

      {error && <Notice tone="error">{error}</Notice>}
      {notice && !error && <Notice>{notice}</Notice>}

      {!mode && (
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {status === "confirmed" && (
            <>
              {google && !training.google_event_id ? (
                <SmallButton
                  disabled={busy}
                  onClick={() =>
                    run(() =>
                      confirmTraining({
                        id: training.id,
                        ...splitIST(training.confirmed_start!),
                        meetLink: "",
                      }),
                    )
                  }
                >
                  {busy ? "Creating…" : "Create Meet link and send invite"}
                </SmallButton>
              ) : (
                !google && (
                  <SmallButton onClick={() => setMode({ kind: "link" })}>
                    {training.meet_link ? "Change Meet link" : "Add Meet link"}
                  </SmallButton>
                )
              )}
              <SmallButton
                onClick={() =>
                  setMode({
                    kind: "confirm",
                    ...splitIST(training.confirmed_start!),
                    fixed: false,
                    change: true,
                  })
                }
              >
                Change time
              </SmallButton>
              <SmallButton
                disabled={busy}
                onClick={() =>
                  window.confirm("Mark this training as done?") &&
                  run(() => closeTraining(training.id, "completed"))
                }
              >
                Mark as done
              </SmallButton>
            </>
          )}
          {status !== "confirmed" && (
            <>
              <SmallButton
                onClick={() =>
                  setMode({ kind: "confirm", date: "", time: "", fixed: false })
                }
              >
                Confirm another time
              </SmallButton>
            </>
          )}
          <SmallButton
            danger
            disabled={busy}
            onClick={() =>
              window.confirm(
                "Cancel this session? The school will be able to choose new times.",
              ) && run(() => closeTraining(training.id, "cancelled"))
            }
          >
            Cancel session
          </SmallButton>
        </div>
      )}
    </div>
  );
}

/** Book training for a school that hasn't asked on the site. */
export function BookForSchool({
  schoolId,
  google,
}: {
  schoolId: string;
  google: boolean;
}) {
  const [openForm, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();
  if (!openForm)
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        Book a session for this school
      </Button>
    );
  return (
    <div className="grid gap-3">
      <ConfirmForm
        mode={{ date: "", time: "", fixed: false }}
        google={google}
        meetLink=""
        busy={busy}
        onCancel={() => setOpen(false)}
        onSubmit={(v) =>
          start(async () => {
            const r = await confirmTraining({ schoolId, ...v });
            if (!r.ok) setError(r.error);
          })
        }
      />
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}

function ConfirmForm({
  mode,
  google,
  meetLink,
  busy,
  onCancel,
  onSubmit,
}: {
  mode: { date: string; time: string; fixed: boolean; change?: boolean };
  google: boolean;
  meetLink: string;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (v: { date: string; time: string; meetLink: string }) => void;
}) {
  const [v, setV] = useState({
    date: mode.date,
    time: mode.time,
    meetLink,
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(v);
  };
  return (
    <Panel onSubmit={submit}>
      {mode.fixed ? (
        <p className="font-semibold text-ink">
          Confirm{" "}
          {formatSlot(new Date(`${v.date}T${v.time}:00+05:30`).toISOString())}
        </p>
      ) : (
        <WhenFields
          date={v.date}
          time={v.time}
          onChange={(p) => setV((x) => ({ ...x, ...p }))}
        />
      )}
      {mode.change && (
        <p className="text-sm text-ink-muted">
          The school sees the new time on their dashboard straight away
          {google
            ? ", and everyone invited gets an updated calendar invite"
            : ""}
          . It will be listed under Postponed.
        </p>
      )}
      {google ? (
        !mode.change && (
          <p className="text-sm text-ink-muted">
            A Google Meet link is made automatically and a calendar invite is
            emailed to the school.
          </p>
        )
      ) : (
        <Field
          id="meet-link"
          label="Google Meet link"
          optional
          hint={MEET_HINT}
        >
          <TextInput
            id="meet-link"
            inputMode="url"
            placeholder="https://meet.google.com/abc-defg-hij"
            value={v.meetLink}
            onChange={(e) => setV((x) => ({ ...x, meetLink: e.target.value }))}
            aria-describedby="meet-link-hint"
          />
        </Field>
      )}
      <PanelButtons busy={busy} onCancel={onCancel}>
        {busy ? "Saving…" : mode.change ? "Save new time" : "Confirm session"}
      </PanelButtons>
    </Panel>
  );
}

function LinkForm({
  value,
  busy,
  onCancel,
  onSubmit,
}: {
  value: string;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (link: string) => void;
}) {
  const [link, setLink] = useState(value);
  return (
    <Panel
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(link);
      }}
    >
      <Field id="meet-link-only" label="Google Meet link" hint={MEET_HINT}>
        <TextInput
          id="meet-link-only"
          inputMode="url"
          placeholder="https://meet.google.com/abc-defg-hij"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          aria-describedby="meet-link-only-hint"
        />
      </Field>
      <PanelButtons busy={busy} onCancel={onCancel}>
        {busy ? "Saving…" : "Save link"}
      </PanelButtons>
    </Panel>
  );
}

function WhenFields({
  date,
  time,
  onChange,
}: {
  date: string;
  time: string;
  onChange: (p: { date?: string; time?: string }) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field id="when-date" label="Date">
        <TextInput
          id="when-date"
          type="date"
          min={todayIST()}
          required
          value={date}
          onChange={(e) => onChange({ date: e.target.value })}
        />
      </Field>
      <Field id="when-time" label="Start time (IST)">
        <TextInput
          id="when-time"
          type="time"
          step={900}
          required
          value={time}
          onChange={(e) => onChange({ time: e.target.value })}
        />
      </Field>
    </div>
  );
}

function Panel({
  onSubmit,
  children,
}: {
  onSubmit: (e: FormEvent) => void;
  children: ReactNode;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-4 rounded-card border border-line bg-cream/60 p-4"
    >
      {children}
    </form>
  );
}

function PanelButtons({
  busy,
  onCancel,
  children,
}: {
  busy: boolean;
  onCancel: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button type="submit" variant="ink" disabled={busy}>
        {children}
      </Button>
      <Button variant="outline" onClick={onCancel} disabled={busy}>
        Back
      </Button>
    </div>
  );
}

function SmallButton({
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
