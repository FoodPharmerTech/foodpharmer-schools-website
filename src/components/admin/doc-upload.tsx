"use client";

import { Trash2, Upload } from "lucide-react";
import { type FormEvent, useRef, useState, useTransition } from "react";
import { deleteDoc, finishDocUpload, startDocUpload } from "@/app/actions/docs";
import { Button } from "@/components/brand/button";
import { Field, Notice, TextInput } from "@/components/forms/fields";
import { DOC_MAX_BYTES, DOC_TYPES, type DocFolder } from "@/lib/docs";
import { createClient } from "@/lib/supabase/client";

/** Team adds a file to one folder. */
export function DocUpload({ folder }: { folder: DocFolder }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<string>();
  const [busy, start] = useTransition();

  function submit(e: FormEvent) {
    e.preventDefault();
    setDone(undefined);
    if (!file) return setError("Please choose a file.");
    if (file.size > DOC_MAX_BYTES) return setError("Files can be up to 50 MB.");
    start(async () => {
      setError(undefined);
      const s = await startDocUpload({
        folder,
        fileName: file.name,
        size: file.size,
      });
      if (!s.ok) return setError(s.error);
      const up = await createClient()
        .storage.from("school-docs")
        .uploadToSignedUrl(s.path, s.token, file, {
          contentType: file.type || undefined,
        });
      if (up.error)
        return setError("The upload didn't finish. Please try again.");
      const r = await finishDocUpload({
        folder,
        path: s.path,
        title,
        fileName: file.name,
        size: file.size,
        mime: file.type,
      });
      if (!r.ok) return setError(r.error);
      setDone(`Added ${title || file.name}.`);
      setFile(null);
      setTitle("");
      if (input.current) input.current.value = "";
    });
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-3 p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`doc-file-${folder}`} label="File (up to 50 MB)">
          <input
            ref={input}
            id={`doc-file-${folder}`}
            type="file"
            accept={DOC_TYPES}
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              setError(undefined);
            }}
            className="block w-full rounded-card border border-line bg-paper text-sm file:mr-3 file:h-11 file:border-0 file:border-r file:border-line file:bg-cream file:px-3 file:font-semibold file:text-ink"
          />
        </Field>
        <Field
          id={`doc-title-${folder}`}
          label="Name schools will see"
          optional
        >
          <TextInput
            id={`doc-title-${folder}`}
            maxLength={120}
            placeholder="e.g. Worksheet 1: Read the label"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {done && <p className="text-sm font-medium text-leaf-ink">{done}</p>}
      <Button
        type="submit"
        variant="ink"
        disabled={busy}
        className="justify-self-start"
      >
        <Upload aria-hidden className="size-4" />
        {busy ? "Uploading…" : "Upload file"}
      </Button>
    </form>
  );
}

export function DeleteDoc({ id, title }: { id: string; title: string }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <span className="grid justify-items-end gap-1">
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          window.confirm(`Delete “${title}”? Schools won't see it any more.`) &&
          start(async () => {
            const r = await deleteDoc(id);
            setError(r.ok ? undefined : r.error);
          })
        }
        className="inline-flex items-center gap-1 text-sm font-semibold text-chilli underline decoration-chilli/30 underline-offset-4 disabled:opacity-50"
      >
        <Trash2 aria-hidden className="size-3.5" />{" "}
        {busy ? "Deleting…" : "Delete"}
      </button>
      {error && <span className="text-sm text-chilli">{error}</span>}
    </span>
  );
}
