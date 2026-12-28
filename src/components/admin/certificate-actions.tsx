"use client";

import { type FormEvent, useState, useTransition } from "react";
import {
  type CertificateResult,
  setCertificatesBlocked,
  setStudentsAttended,
} from "@/app/actions/certificates";
import { Button } from "@/components/brand/button";
import { Field, Notice, TextInput } from "@/components/forms/fields";
import { certificateFiles, download } from "@/lib/certificates/browser";
import { todayIST } from "@/lib/training";

/** Correct how many students attended a class day. */
export function AttendedEditor({
  dayId,
  attended,
}: {
  dayId: string;
  attended: number | null;
}) {
  const [value, setValue] = useState(String(attended ?? ""));
  const [result, setResult] = useState<CertificateResult>();
  const [busy, start] = useTransition();
  const id = `attended-${dayId}`;

  function submit(e: FormEvent) {
    e.preventDefault();
    start(async () => {
      setResult(await setStudentsAttended(dayId, Number(value)));
    });
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-2">
      <Field id={id} label="Students who attended">
        <div className="flex gap-2">
          <TextInput
            id={id}
            inputMode="numeric"
            className="h-11"
            value={value}
            onChange={(e) => {
              setResult(undefined);
              setValue(e.target.value.replace(/\D/g, "").slice(0, 4));
            }}
          />
          <Button
            type="submit"
            variant="outline"
            disabled={busy || !value || value === String(attended ?? "")}
          >
            {busy ? "Saving…" : "Save"}
          </Button>
        </div>
      </Field>
      {result && !result.ok && <Notice tone="error">{result.error}</Notice>}
    </form>
  );
}

/** Stop a school from making certificates, or allow it again. */
export function BlockCertificates({
  schoolId,
  blocked,
}: {
  schoolId: string;
  blocked: boolean;
}) {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div className="grid gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          if (
            !blocked &&
            !window.confirm("Stop this school from making certificates?")
          )
            return;
          start(async () => {
            setError(undefined);
            const r = await setCertificatesBlocked(schoolId, !blocked);
            if (!r.ok) setError(r.error);
          });
        }}
        className={
          blocked
            ? "justify-self-start text-sm font-semibold text-ink underline underline-offset-4 disabled:opacity-50"
            : "justify-self-start text-sm font-semibold text-chilli underline underline-offset-4 disabled:opacity-50"
        }
      >
        {blocked ? "Allow certificates again" : "Stop certificates"}
      </button>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  );
}

/** Downloads one certificate marked SAMPLE, to see the design. */
export function SampleCertificate() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  return (
    <div className="grid gap-2">
      <Button
        variant="outline"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(false);
          try {
            const [files, { drawCertificates }] = await Promise.all([
              certificateFiles(),
              import("@/lib/certificates/draw"),
            ]);
            const pdf = await drawCertificates(
              files,
              { schoolName: "Sample Public School", date: todayIST() },
              [{ name: "Aarav Sharma", className: "5", section: "B" }],
              { sample: true },
            );
            download(pdf, "application/pdf", "Sample-certificate.pdf");
          } catch (e) {
            console.error("[certificates]", e);
            setError(true);
          }
          setBusy(false);
        }}
      >
        {busy ? "Preparing…" : "See a sample"}
      </Button>
      {error && (
        <Notice tone="error">That didn&rsquo;t work. Please try again.</Notice>
      )}
    </div>
  );
}
