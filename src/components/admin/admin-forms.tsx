"use client";

import { type FormEvent, useState, useTransition } from "react";
import {
  addTeamMember,
  saveSchool,
  setAccountOn,
  unlinkFromSchool,
} from "@/app/actions/admin";
import { Button } from "@/components/brand/button";
import {
  Field,
  Notice,
  PhoneInput,
  Select,
  TextArea,
  TextInput,
} from "@/components/forms/fields";
import { schoolStatuses } from "@/content/registration";

/** Stage and private notes for one school. */
export function SchoolEditor({
  id,
  status,
  notes,
}: {
  id: string;
  status: string;
  notes: string;
}) {
  const [values, setValues] = useState({ status, notes });
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [busy, start] = useTransition();
  const changed = values.status !== status || values.notes !== (notes ?? "");

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveSchool(id, values);
      setMessage(
        r.ok ? { ok: true, text: "Saved." } : { ok: false, text: r.error },
      );
    });
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <Field id="school-status" label="Stage">
        <Select
          id="school-status"
          placeholder="Choose a stage"
          options={schoolStatuses}
          value={values.status}
          onChange={(e) => {
            setValues((v) => ({ ...v, status: e.target.value }));
            setMessage(undefined);
          }}
        />
      </Field>
      <Field
        id="school-notes"
        label="Team notes"
        hint="Only Food Pharmer's team sees these."
      >
        <TextArea
          id="school-notes"
          value={values.notes}
          placeholder="e.g. Called the principal on 5 Jan. Wants a session in Hindi."
          onChange={(e) => {
            setValues((v) => ({ ...v, notes: e.target.value }));
            setMessage(undefined);
          }}
        />
      </Field>
      {message && (
        <Notice tone={message.ok ? "info" : "error"}>{message.text}</Notice>
      )}
      <Button
        type="submit"
        variant="ink"
        className="justify-self-start"
        disabled={busy || !changed}
      >
        {busy ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}

/** Remove from school, and switch an account off or back on. */
export function PersonActions({
  id,
  name,
  schoolName,
  active,
  isMe = false,
}: {
  id: string;
  name: string;
  /** Shown when they are linked to a school. */
  schoolName?: string;
  active: boolean;
  isMe?: boolean;
}) {
  const [error, setError] = useState<string>();
  const [busy, start] = useTransition();

  const run = (
    question: string,
    action: () => Promise<{ ok: boolean; error?: string }>,
  ) => {
    if (!window.confirm(question)) return;
    setError(undefined);
    start(async () => {
      const r = await action();
      if (!r.ok) setError(r.error);
    });
  };

  if (isMe) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      {schoolName && (
        <Button
          variant="link"
          className="h-auto text-sm"
          disabled={busy}
          onClick={() =>
            run(
              `Remove ${name} from ${schoolName}? Their account stays; they can choose a school again.`,
              () => unlinkFromSchool(id),
            )
          }
        >
          Remove from school
        </Button>
      )}
      <Button
        variant="link"
        className="h-auto text-sm"
        disabled={busy}
        onClick={() =>
          active
            ? run(
                `Switch off ${name}'s account? They won't be able to log in until you switch it back on. Nothing is deleted.`,
                () => setAccountOn(id, false),
              )
            : run(`Switch ${name}'s account back on?`, () =>
                setAccountOn(id, true),
              )
        }
      >
        {active ? "Switch off account" : "Switch back on"}
      </Button>
      {error && (
        <p role="alert" className="w-full text-sm font-medium text-chilli">
          {error}
        </p>
      )}
    </div>
  );
}

/** Add someone to Food Pharmer's team. */
export function AddTeamMember() {
  const empty = { name: "", email: "", phone: "" };
  const [values, setValues] = useState(empty);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<{
    name: string;
    email: string;
    tempPassword?: string;
  }>();
  const [busy, start] = useTransition();

  const set = (k: keyof typeof empty) => (v: string) => {
    setValues((x) => ({ ...x, [k]: v }));
    setError(undefined);
  };

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setDone(undefined);
    setError(undefined);
    start(async () => {
      const r = await addTeamMember(values);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setDone({
        name: values.name,
        email: values.email.trim().toLowerCase(),
        tempPassword: r.tempPassword,
      });
      setValues(empty);
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {done && (
        <Notice>
          {done.tempPassword ? (
            <>
              <strong>{done.name}</strong> is on the team. Send them these
              details privately (this password is shown only once):
              <span className="mt-2 block font-sans">
                Log in at this site&rsquo;s /login page
                <br />
                Email: <strong>{done.email}</strong>
                <br />
                Temporary password:{" "}
                <strong className="select-all">{done.tempPassword}</strong>
              </span>
              <span className="mt-2 block">
                Ask them to change it after logging in.
              </span>
            </>
          ) : (
            <>
              <strong>{done.name}</strong> already had an account, so it&rsquo;s
              now a team account. They log in as before.
            </>
          )}
        </Notice>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="tm-name" label="Name">
          <TextInput
            id="tm-name"
            autoComplete="off"
            value={values.name}
            onChange={(e) => set("name")(e.target.value)}
          />
        </Field>
        <Field id="tm-email" label="Email">
          <TextInput
            id="tm-email"
            type="email"
            autoComplete="off"
            value={values.email}
            onChange={(e) => set("email")(e.target.value)}
          />
        </Field>
        <Field id="tm-phone" label="Mobile number" className="sm:col-span-2">
          <PhoneInput
            id="tm-phone"
            value={values.phone}
            onChange={set("phone")}
          />
        </Field>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <Button
        type="submit"
        variant="ink"
        className="justify-self-start"
        disabled={busy}
      >
        {busy ? "Adding…" : "Add to team"}
      </Button>
    </form>
  );
}
