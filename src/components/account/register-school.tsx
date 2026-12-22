"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { joinSchool, registerSchool } from "@/app/actions/school";
import { SchoolPicker } from "@/components/account/school-list";
import { FormSkeleton } from "@/components/account/signup-start";
import { Button } from "@/components/brand/button";
import { CityInput } from "@/components/forms/city-input";
import {
  Field,
  Notice,
  PincodeInput,
  Select,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import { QuestionFields } from "@/components/forms/question-fields";
import { type ListedSchool, indianStates } from "@/content/registration";
import {
  type Answer,
  type Answers,
  type Me,
  schoolQuestions,
  schoolSections,
  tidySchoolAnswers,
} from "@/content/school-questions";
import { cn } from "@/lib/cn";
import { emailTypoFix } from "@/lib/email-typo";
import { placeMismatch } from "@/lib/pincode-place";
import {
  isAnswered,
  isShown,
  problemsWith,
  requiredQuestions,
} from "@/lib/questions";
import {
  type SchoolMatch,
  cityForState,
  schoolsAtPincode,
} from "@/lib/school-match";
import {
  clearSignupDraft,
  saveSignupDraft,
  useSignupDraft,
} from "@/lib/signup-draft";
import { useSchoolsIn } from "@/lib/use-schools";
import { isPincode, isSchoolName } from "@/lib/validate";

/**
 * The fixed questions: where the school is. Everything else on this form
 * comes from src/content/school-questions.ts.
 */
const PLACE = ["schoolName", "state", "city", "area", "pincode"] as const;
type PlaceKey = (typeof PLACE)[number];

const placeMissing: Record<PlaceKey, string> = {
  schoolName: "Please enter the school's name.",
  state: "Please choose the state.",
  city: "Please enter the city.",
  area: "Please enter the area or locality.",
  pincode: "Please enter the PIN code.",
};

const str = (v: Answer | undefined) => (typeof v === "string" ? v : "");

function placeProblems(v: Answers) {
  const e: Record<string, string> = {};
  for (const k of PLACE) if (!str(v[k]).trim()) e[k] = placeMissing[k];
  if (!e.schoolName && !isSchoolName(str(v.schoolName)))
    e.schoolName = placeMissing.schoolName;
  if (!e.pincode && !isPincode(str(v.pincode)))
    e.pincode = "Please enter a 6-digit PIN code.";
  return e;
}

function validate(v: Answers, keptEmails: string[]) {
  const e = { ...placeProblems(v), ...problemsWith(schoolQuestions(), v) };
  // Their own email was already checked at sign-up.
  for (const q of schoolQuestions()) {
    const email = str(v[q.key]);
    if (q.type !== "email" || e[q.key] || !isShown(q, v) || !email) continue;
    if (emailTypoFix(email) && !keptEmails.includes(email))
      e[q.key] = "Please check this email address.";
  }
  return e;
}

/** Changes whenever the PIN code, state or city does. */
const placeKey = (v: Answers) =>
  [str(v.pincode), str(v.state), str(v.city).trim()].join("|");

export function RegisterSchool({
  me,
  schoolName,
}: {
  me: Me;
  /** What they typed as their school's name at sign-up. */
  schoolName: string;
}) {
  const draft = useSignupDraft();
  if (draft === undefined) return <FormSkeleton rows={6} />;
  return (
    <RegisterSchoolForm
      me={me}
      initial={{ schoolName, ...(draft.school as Answers | undefined) }}
    />
  );
}

function RegisterSchoolForm({ me, initial }: { me: Me; initial: Answers }) {
  const router = useRouter();
  const [values, setValues] = useState<Answers>(initial);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [duplicates, setDuplicates] = useState<SchoolMatch[] | null>(null);
  const [formError, setFormError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const [keptEmails, setKeptEmails] = useState<string[]>([]);
  const [mismatch, setMismatch] = useState<{ key: string; text?: string }>();
  /** The PIN code, state and city they said are right anyway. */
  const [confirmedPlace, setConfirmedPlace] = useState("");
  const place = placeKey(values);
  const placeWarning =
    mismatch?.key === place && confirmedPlace !== place
      ? mismatch.text
      : undefined;

  const pincode = str(values.pincode);
  const state = str(values.state);
  const city = str(values.city);

  // Once the PIN code, state and city are in, check they belong together.
  useEffect(() => {
    if (!isPincode(pincode) || !state || !city.trim()) return;
    let current = true;
    const timer = setTimeout(async () => {
      const v = { pincode, state, city: city.trim() };
      const text = await placeMismatch(v);
      if (current) setMismatch({ key: place, text });
    }, 600);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [pincode, state, city, place]);

  const atPincode = schoolsAtPincode(useSchoolsIn(state), pincode);

  const required = [
    ...PLACE,
    ...requiredQuestions(schoolQuestions(), values).map((q) => q.key),
  ];
  const answered = required.filter((k) =>
    isAnswered({ key: k, type: "text", label: "" }, values),
  ).length;
  const percent = Math.round((answered / required.length) * 100);

  function update(patch: Answers) {
    const next = tidySchoolAnswers({ ...values, ...patch });
    setValues(next);
    // Saved as they go, so closing the tab loses nothing.
    saveSignupDraft({ school: next });
    setErrors((e) => {
      const cleared = { ...e };
      for (const k of Object.keys(patch)) delete cleared[k];
      return cleared;
    });
    setDuplicates(null);
  }

  const set = (key: string, value: Answer) => update({ [key]: value });

  function done() {
    clearSignupDraft();
    router.push("/dashboard");
    router.refresh();
  }

  async function join(school: ListedSchool) {
    setFormError(undefined);
    const result = await joinSchool(school.id);
    if (result.ok) return done();
    setFormError(result.error);
  }

  function showErrors(next: Record<string, string | undefined>) {
    setErrors(next);
    const first = Object.keys(next).find((k) => next[k]);
    const el =
      document.getElementById(`rs-${first}`) ??
      document.getElementsByName(first ?? "")[0];
    el?.focus();
  }

  async function submit(notListed: boolean) {
    setFormError(undefined);
    const next = validate(values, keptEmails);
    if (!next.pincode && placeWarning)
      next.pincode = "Please check the PIN code, state and city.";
    if (Object.keys(next).length) return showErrors(next);

    setBusy(true);
    const answers = Object.fromEntries(
      Object.entries(values).filter(([k]) => !PLACE.includes(k as PlaceKey)),
    );
    const result = await registerSchool({
      schoolName: str(values.schoolName),
      state,
      city,
      area: str(values.area),
      pincode,
      answers,
      notListed,
    });
    if (result.ok) return done();
    setBusy(false);
    if ("duplicates" in result) setDuplicates(result.duplicates);
    else if (result.errors) showErrors(result.errors);
    else setFormError(result.error);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void submit(false);
  }

  const placeText = (
    key: "schoolName" | "area",
    props: { label: string; placeholder: string; autoComplete?: string },
  ) => (
    <Field id={`rs-${key}`} label={props.label} error={errors[key]}>
      <TextInput
        id={`rs-${key}`}
        placeholder={props.placeholder}
        autoComplete={props.autoComplete}
        value={str(values[key])}
        onChange={(e) => set(key, e.target.value)}
        {...describedBy(`rs-${key}`, { error: errors[key] })}
      />
    </Field>
  );

  const questionProps = {
    answers: values,
    errors,
    onChange: set,
    idPrefix: "rs",
    me,
    keptEmails,
    onKeepEmail: (key: string, email: string) => {
      setKeptEmails((k) => [...k, email]);
      setErrors((e) => ({ ...e, [key]: undefined }));
    },
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8">
      {/* Progress: sticks to the top while they scroll the form. */}
      <div className="sticky top-0 z-10 -mx-5 -mt-5 border-b border-line bg-paper/95 px-5 pt-4 pb-3 backdrop-blur sm:-mx-8 sm:-mt-8 sm:px-8">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-semibold text-ink">
            {answered} of {required.length} questions answered
          </span>
          <span className="font-sans text-ink-muted tabular-nums">
            {percent}%
          </span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-label="Form progress"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-mustard transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          Your answers are saved as you type.
        </p>
      </div>

      {schoolSections.map((section, i) => (
        <FormSection
          key={section.number}
          number={section.number}
          title={section.title}
          intro={section.intro}
        >
          {i === 0 && (
            <>
              {placeText("schoolName", {
                label: "School name",
                placeholder: "e.g. Sunrise Public School, Sector 45",
                autoComplete: "organization",
              })}
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="rs-state" label="State" error={errors.state}>
                  <Select
                    id="rs-state"
                    placeholder="Choose a state"
                    options={indianStates}
                    value={state}
                    onChange={(e) =>
                      update({
                        state: e.target.value,
                        city: cityForState(city, state, e.target.value),
                      })
                    }
                    {...describedBy("rs-state", { error: errors.state })}
                  />
                </Field>
                <Field id="rs-city" label="City or town" error={errors.city}>
                  <CityInput
                    id="rs-city"
                    state={state}
                    value={city}
                    onChange={(c) => set("city", c)}
                    {...describedBy("rs-city", { error: errors.city })}
                  />
                </Field>
                {placeText("area", {
                  label: "Area or locality",
                  placeholder: "e.g. Hadapsar or Sector 45",
                })}
                <Field
                  id="rs-pincode"
                  label="School PIN code"
                  error={errors.pincode}
                >
                  <PincodeInput
                    id="rs-pincode"
                    value={pincode}
                    onChange={(d) => set("pincode", d)}
                    {...describedBy("rs-pincode", { error: errors.pincode })}
                  />
                </Field>
              </div>
              <div aria-live="polite" className="empty:hidden">
                {placeWarning && (
                  <div className="rounded-card bg-mustard-wash p-4 text-[15px]">
                    <p>
                      <strong>{placeWarning}</strong> Please check them.
                    </p>
                    <Button
                      variant="outline"
                      className="mt-3"
                      onClick={() => {
                        setConfirmedPlace(place);
                        setErrors((e) => ({ ...e, pincode: undefined }));
                      }}
                    >
                      They&rsquo;re all correct
                    </Button>
                  </div>
                )}
              </div>
              <div aria-live="polite" className="empty:hidden">
                {atPincode.length > 0 && !duplicates && (
                  <div className="grid gap-3 rounded-card border border-line bg-cream p-4">
                    <p className="text-[15px] text-ink-soft">
                      <strong className="text-ink">
                        Already registered at {pincode}.
                      </strong>{" "}
                      If one of these is yours, join it. If not, carry on.
                    </p>
                    <SchoolPicker
                      key={pincode}
                      matches={atPincode}
                      onJoin={join}
                    />
                  </div>
                )}
              </div>
            </>
          )}
          <QuestionFields questions={section.questions} {...questionProps} />
        </FormSection>
      ))}

      {formError && <Notice tone="error">{formError}</Notice>}

      {duplicates && duplicates.length > 0 && (
        <div className="grid gap-4 rounded-card border border-mustard bg-mustard-wash p-5">
          <p className="font-display text-xl font-medium">
            Is it one of these?
          </p>
          <p className="-mt-2 text-[15px] text-ink-soft">
            {duplicates.length === 1
              ? "A school with a similar name is"
              : "Schools with a similar name are"}{" "}
            already registered. If one is yours, join it instead so your
            colleagues can see your work.
          </p>
          <SchoolPicker matches={duplicates} onJoin={join} />
          <Button
            variant="outline"
            className="justify-self-start"
            disabled={busy}
            onClick={() => void submit(true)}
          >
            No, mine is different. Register it.
          </Button>
        </div>
      )}

      {!duplicates && (
        <Button
          type="submit"
          variant="mustard"
          size="lg"
          className="w-full"
          disabled={busy}
        >
          <Check aria-hidden className="size-5" /> Register school
        </Button>
      )}
    </form>
  );
}

function FormSection({
  number,
  title,
  intro,
  children,
}: {
  number: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "grid gap-5 border-t border-line pt-8 first-of-type:border-t-0 first-of-type:pt-0",
      )}
    >
      <div>
        <p className="eyebrow text-mustard-ink">{number}</p>
        <h2 className="mt-2 font-display text-2xl font-medium">{title}</h2>
        {intro && <p className="mt-1 text-[15px] text-ink-soft">{intro}</p>}
      </div>
      {children}
    </section>
  );
}
