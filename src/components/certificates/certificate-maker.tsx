"use client";

import { Download, FileUp, Plus, Trash2 } from "lucide-react";
import { type ReactNode, useMemo, useRef, useState } from "react";
import type { CertificateResult } from "@/app/actions/certificates";
import { FormCard } from "@/components/account/account-shell";
import { Button, buttonStyles } from "@/components/brand/button";
import {
  Field,
  Notice,
  Select,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import {
  SAMPLE_LIST,
  certificateFiles,
  download,
  fileName,
  readLogo,
  readStudentFile,
} from "@/lib/certificates/browser";
import {
  MAX_STUDENTS,
  type Student,
  groupByClass,
  repeatedIds,
  sortStudents,
  studentProblem,
} from "@/lib/certificates/students";
import { formatClassDate } from "@/lib/class-days";
import { cn } from "@/lib/cn";

type Day = {
  id: string;
  class_date: string;
  label: string | null;
  students_attended: number | null;
  made: number;
};

const SHOWN = 50;
const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString("en-IN")} ${n === 1 ? one : many}`;

/**
 * Three steps on one page: the class day, the list of students, then the
 * certificates. Everything is drawn in this browser; `record` only tells
 * the server how many (and may refuse).
 */
export function CertificateMaker({
  schoolName,
  days,
  record,
}: {
  schoolName: string;
  days: Day[];
  record: (input: {
    dayId: string;
    count: number;
    attended: number;
  }) => Promise<CertificateResult>;
}) {
  const [dayId, setDayId] = useState((days.find((d) => !d.made) ?? days[0]).id);
  const day = days.find((d) => d.id === dayId) ?? days[0];
  // Fixed once certificates have been made for the day (only the team can
  // change it then).
  const fixed = day.made > 0 ? day.students_attended : null;
  const [attendedInput, setAttended] = useState<string>();
  const attendedText = attendedInput ?? String(day.students_attended ?? "");
  const attended = fixed ?? Number(attendedText);

  const [students, setStudents] = useState<Student[]>([]);
  const nextId = useRef(1);
  const [skipped, setSkipped] = useState(0);
  const [shown, setShown] = useState(SHOWN);
  const [logo, setLogo] = useState<{ data: Uint8Array; name: string }>();

  const [listError, setListError] = useState<string>();
  const [logoError, setLogoError] = useState<string>();
  const [attendedError, setAttendedError] = useState<string>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState<string>();
  /** The list the server agreed to; it can be downloaded again freely. */
  const [ready, setReady] = useState<{
    students: Student[];
    day: Day;
    logo?: Uint8Array;
  }>();

  const problems = useMemo(
    () => students.filter((s) => studentProblem(s)).length,
    [students],
  );
  const repeated = useMemo(() => repeatedIds(students), [students]);

  /** Any change means the certificates must be asked for again. */
  function changed() {
    setError(undefined);
    setReady(undefined);
  }

  async function chooseList(file?: File) {
    if (!file) return;
    changed();
    setListError(undefined);
    setBusy("Reading your list…");
    const result = await readStudentFile(file);
    setBusy(undefined);
    if (!result.ok) return setListError(result.error);
    setStudents(
      sortStudents(result.students).map((s) => ({
        ...s,
        id: nextId.current++,
      })),
    );
    setSkipped(result.skipped);
    setShown(SHOWN);
  }

  async function chooseLogo(file?: File) {
    if (!file) return;
    changed();
    setLogoError(undefined);
    setBusy("Reading the logo…");
    const data = await readLogo(file);
    setBusy(undefined);
    if (data) setLogo({ data, name: file.name });
    else setLogoError("Please choose a PNG or JPG picture, up to 10 MB.");
  }

  const edit = (id: number, change: Partial<Student>) => {
    changed();
    setStudents((all) =>
      all.map((s) => (s.id === id ? { ...s, ...change } : s)),
    );
  };

  async function draw(
    list: Student[],
    on: { day: Day; logo?: Uint8Array },
    name: string,
    sample = false,
  ) {
    setError(undefined);
    setBusy("Preparing…");
    try {
      const [files, { drawCertificates }] = await Promise.all([
        certificateFiles(),
        import("@/lib/certificates/draw"),
      ]);
      const pdf = await drawCertificates(
        files,
        { schoolName, logo: on.logo, date: on.day.class_date },
        list,
        {
          sample,
          onProgress: (n) =>
            setBusy(`Making certificates: ${n} of ${list.length}…`),
        },
      );
      download(pdf, "application/pdf", `${name}.pdf`);
    } catch (e) {
      console.error("[certificates]", e);
      setError(
        "We couldn't make the PDF. Please check the internet and try again.",
      );
    }
    setBusy(undefined);
  }

  const pdfName = (d: Day, ...rest: string[]) =>
    fileName("Certificates", schoolName, ...rest, d.class_date);

  async function make() {
    setError(undefined);
    if (
      !Number.isInteger(attended) ||
      attended < 1 ||
      attended > MAX_STUDENTS
    ) {
      setAttendedError(`Please enter a number from 1 to ${MAX_STUDENTS}.`);
      document.getElementById("attended")?.focus();
      return;
    }
    if (students.length > attended)
      return setError(
        `Your list has ${plural(students.length, "name")}, but you said ${plural(attended, "student")} attended. ${
          fixed === null
            ? "Please correct the number or the list."
            : "Please shorten the list, or contact us if the number is wrong."
        }`,
      );
    setBusy("Checking…");
    const result = await record({
      dayId: day.id,
      count: students.length,
      attended,
    }).catch(() => null);
    setBusy(undefined);
    if (!result?.ok)
      return setError(
        result?.error ??
          "We couldn't reach the website. Please check the internet and try again.",
      );
    const agreed = { students, day, logo: logo?.data };
    setReady(agreed);
    await draw(students, agreed, pdfName(day));
  }

  const groups = ready ? groupByClass(ready.students) : [];

  return (
    <div className="grid gap-5">
      <Step n={1} title="Your class day">
        {days.length > 1 ? (
          <Field id="cert-day" label="Which class day is this for?">
            <Select
              id="cert-day"
              placeholder="Choose a class day"
              value={day.id}
              disabled={Boolean(busy)}
              onChange={(e) => {
                changed();
                setDayId(e.target.value);
                setAttended(undefined);
                setAttendedError(undefined);
              }}
              options={days.map((d) => ({
                value: d.id,
                label: [
                  formatClassDate(d.class_date),
                  d.label,
                  d.made ? `${d.made} made` : null,
                ]
                  .filter(Boolean)
                  .join(" · "),
              }))}
            />
          </Field>
        ) : (
          <p className="text-[17px] text-ink">
            <span className="font-semibold">
              {formatClassDate(day.class_date)}
            </span>
            {day.label && ` · ${day.label}`}
          </p>
        )}
        {fixed !== null ? (
          <p className="text-[15px] text-ink-soft">
            {plural(fixed, "student")} attended.{" "}
            {plural(day.made, "certificate")} made so far. If the number is
            wrong, please contact us.
          </p>
        ) : (
          <Field
            id="attended"
            label="How many students attended?"
            hint="All sections together, on this day."
            error={attendedError}
            className="max-w-xs"
          >
            <TextInput
              id="attended"
              inputMode="numeric"
              placeholder="e.g. 120"
              disabled={Boolean(busy)}
              value={attendedText}
              onChange={(e) => {
                changed();
                setAttendedError(undefined);
                setAttended(e.target.value.replace(/\D/g, "").slice(0, 4));
              }}
              {...describedBy("attended", { hint: true, error: attendedError })}
            />
          </Field>
        )}
        <div className="grid justify-items-start gap-2">
          <p className="text-[15px] font-semibold text-ink">
            School logo{" "}
            <span className="font-normal text-ink-muted">(optional)</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <FileButton
              id="cert-logo"
              accept="image/png,image/jpeg"
              disabled={Boolean(busy)}
              onFile={chooseLogo}
            >
              {logo ? "Change logo" : "Choose logo"}
            </FileButton>
            {logo && (
              <span className="text-sm break-all text-ink-soft">
                {logo.name}{" "}
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={() => {
                    changed();
                    setLogo(undefined);
                  }}
                  className="font-semibold text-ink underline underline-offset-4"
                >
                  Remove
                </button>
              </span>
            )}
          </div>
          {logoError && (
            <p role="alert" className="text-sm font-medium text-chilli">
              {logoError}
            </p>
          )}
        </div>
      </Step>

      <Step n={2} title="Your students">
        <p className="text-[15px] leading-relaxed text-ink-soft">
          Upload an Excel (.xlsx) or CSV list with the columns Name, Class and
          Section (Section is optional). Names stay on your device: they are
          never sent to us.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <FileButton
            id="cert-list"
            accept=".xlsx,.csv,.xls"
            disabled={Boolean(busy)}
            strong={!students.length}
            onFile={chooseList}
          >
            <FileUp aria-hidden className="size-4" />
            {students.length ? "Upload another list" : "Upload list"}
          </FileButton>
          <Button
            variant="link"
            onClick={() =>
              download(
                `\ufeff${SAMPLE_LIST}`,
                "text/csv;charset=utf-8",
                "Sample-student-list.csv",
              )
            }
          >
            Download a sample list
          </Button>
        </div>
        {listError && <Notice tone="error">{listError}</Notice>}
        {students.length > 0 && (
          <StudentTable
            students={students}
            shown={shown}
            repeated={repeated}
            disabled={Boolean(busy)}
            onEdit={edit}
            onRemove={(id) => {
              changed();
              setStudents((all) => all.filter((s) => s.id !== id));
            }}
            onMore={() => setShown((n) => n + 200)}
            summary={
              <>
                <span className="font-semibold text-ink">
                  {plural(students.length, "student")}
                </span>
                {skipped > 0 &&
                  ` · ${plural(skipped, "row")} without a name left out`}
                {repeated.size > 0 &&
                  ` · ${plural(repeated.size, "name")} listed twice`}
              </>
            }
          />
        )}
        <Button
          variant="outline"
          className="justify-self-start"
          disabled={Boolean(busy) || students.length >= MAX_STUDENTS}
          onClick={() => {
            changed();
            const last = students.at(-1);
            setStudents((all) => [
              ...all,
              {
                id: nextId.current++,
                name: "",
                className: last?.className ?? "",
                section: last?.section ?? "",
              },
            ]);
            setShown((n) => Math.max(n, students.length + 1));
          }}
        >
          <Plus aria-hidden className="size-4" />
          {students.length ? "Add a student" : "Type names instead"}
        </Button>
      </Step>

      <Step n={3} title="Your certificates">
        {error && <Notice tone="error">{error}</Notice>}
        {ready ? (
          <>
            <Notice>
              {plural(ready.students.length, "certificate")} ready. Download
              them here as often as you like until you leave this page.
            </Notice>
            <Button
              variant="mustard"
              className="justify-self-start"
              disabled={Boolean(busy)}
              onClick={() => draw(ready.students, ready, pdfName(ready.day))}
            >
              <Download aria-hidden className="size-4" /> Download all (PDF)
            </Button>
            {groups.length > 1 && (
              <div className="grid gap-2">
                <p className="text-[15px] font-semibold text-ink">
                  Or one PDF per class
                </p>
                <ul className="flex flex-wrap gap-2">
                  {groups.map((g) => (
                    <li key={g.label}>
                      <Button
                        variant="outline"
                        disabled={Boolean(busy)}
                        onClick={() =>
                          draw(g.students, ready, pdfName(ready.day, g.label))
                        }
                      >
                        {g.label}{" "}
                        <span className="font-normal text-ink-muted">
                          ({g.students.length})
                        </span>
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <>
            <p className="text-[15px] leading-relaxed text-ink-soft">
              {!students.length
                ? "Add your students first."
                : problems
                  ? `Please fix ${plural(problems, "name")} marked in red above.`
                  : "Check the spelling of every name first. Look at a sample, then make them all."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                variant={students.length ? "mustard" : "ink"}
                disabled={Boolean(busy) || !students.length || problems > 0}
                onClick={make}
              >
                {students.length
                  ? `Make ${plural(students.length, "certificate")}`
                  : "Make certificates"}
              </Button>
              <Button
                variant="outline"
                disabled={Boolean(busy) || !students.length || problems > 0}
                onClick={() =>
                  draw(
                    sortStudents(students).slice(0, 1),
                    { day, logo: logo?.data },
                    "Sample-certificate",
                    true,
                  )
                }
              >
                See a sample first
              </Button>
            </div>
          </>
        )}
        <p role="status" className="text-sm text-ink-muted empty:hidden">
          {busy}
        </p>
      </Step>
    </div>
  );
}

function Step({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <FormCard className="grid gap-5 sm:p-7">
      <h2 className="flex items-center gap-3 font-display text-[1.45rem] leading-tight font-medium text-ink">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-sans text-sm font-bold text-paper"
        >
          {n}
        </span>
        {title}
      </h2>
      {children}
    </FormCard>
  );
}

/** A file picker that looks like the site's buttons. */
function FileButton({
  id,
  accept,
  disabled,
  strong,
  onFile,
  children,
}: {
  id: string;
  accept: string;
  disabled?: boolean;
  strong?: boolean;
  onFile: (file?: File) => void;
  children: ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className={buttonStyles({
        variant: strong ? "mustard" : "outline",
        className: cn(
          "cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink",
          disabled && "pointer-events-none opacity-50",
        ),
      })}
    >
      <input
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          // So the same file can be chosen again after fixing it.
          e.target.value = "";
        }}
      />
      {children}
    </label>
  );
}

const cell =
  "h-11 w-full min-w-0 rounded-card border border-ink/20 bg-paper px-3 text-base text-ink focus:border-ink focus:ring-3 focus:ring-mustard/50 focus:outline-none aria-invalid:border-chilli sm:text-[15px]";

function StudentTable({
  students,
  shown,
  repeated,
  disabled,
  summary,
  onEdit,
  onRemove,
  onMore,
}: {
  students: Student[];
  shown: number;
  repeated: Set<number>;
  disabled: boolean;
  summary: ReactNode;
  onEdit: (id: number, change: Partial<Student>) => void;
  onRemove: (id: number) => void;
  onMore: () => void;
}) {
  // Names to fix come first in what is shown, however long the list is.
  const visible = students.filter(
    (s, i) => i < shown || studentProblem(s) !== undefined,
  );
  return (
    <div className="grid gap-3">
      <p className="text-[15px] text-ink-soft">{summary}</p>
      <ul className="grid max-h-[28rem] gap-3 overflow-y-auto rounded-card border border-line bg-cream/60 p-3">
        {visible.map((s) => {
          const problem = studentProblem(s);
          const note =
            problem ?? (repeated.has(s.id) ? "Listed twice" : undefined);
          return (
            <li
              key={s.id}
              className="grid grid-cols-[1fr_1fr_2.75rem] gap-2 sm:grid-cols-[1fr_6rem_6rem_2.75rem]"
            >
              <input
                aria-label="Student's name"
                placeholder="Name"
                className={cn(cell, "col-span-3 sm:col-span-1")}
                value={s.name}
                disabled={disabled}
                aria-invalid={problem ? true : undefined}
                aria-describedby={note ? `note-${s.id}` : undefined}
                onChange={(e) => onEdit(s.id, { name: e.target.value })}
              />
              <input
                aria-label="Class"
                placeholder="Class"
                className={cell}
                value={s.className}
                disabled={disabled}
                onChange={(e) => onEdit(s.id, { className: e.target.value })}
              />
              <input
                aria-label="Section"
                placeholder="Section"
                className={cell}
                value={s.section}
                disabled={disabled}
                onChange={(e) => onEdit(s.id, { section: e.target.value })}
              />
              <button
                type="button"
                aria-label={`Remove ${s.name || "this row"}`}
                disabled={disabled}
                onClick={() => onRemove(s.id)}
                className="grid size-11 place-items-center rounded-card text-ink-muted hover:bg-paper hover:text-chilli"
              >
                <Trash2 aria-hidden className="size-4" />
              </button>
              {note && (
                <p
                  id={`note-${s.id}`}
                  className={cn(
                    "col-span-full -mt-1 text-sm font-medium",
                    problem ? "text-chilli" : "text-mustard-ink",
                  )}
                >
                  {note}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {students.length > visible.length && (
        <Button variant="link" className="justify-self-start" onClick={onMore}>
          Show more ({students.length - visible.length} not shown)
        </Button>
      )}
    </div>
  );
}
