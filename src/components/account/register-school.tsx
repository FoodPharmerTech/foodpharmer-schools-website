"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { SchoolPicker } from "@/components/account/school-list";
import { FormSkeleton } from "@/components/account/signup-start";
import { Button } from "@/components/brand/button";
import { CityInput } from "@/components/forms/city-input";
import { EmailField } from "@/components/forms/email-field";
import {
  ChoiceGroup,
  Field,
  PhoneInput,
  PincodeInput,
  Select,
  TextArea,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import {
  type ListedSchool,
  boards,
  indianStates,
  languageMediums,
  participatingClasses,
  sampleSchools,
  staffRoles,
} from "@/content/registration";
import { cn } from "@/lib/cn";
import { emailTypoFix } from "@/lib/email-typo";
import { placeMismatch } from "@/lib/pincode-place";
import {
  type SchoolMatch,
  cityForState,
  findSimilarSchools,
  schoolsAtPincode,
} from "@/lib/school-match";
import {
  type SignupDraft,
  saveSignupDraft,
  useSignupDraft,
} from "@/lib/signup-draft";
import {
  type Errors,
  hasErrors,
  isEmail,
  isIndianMobile,
  isPincode,
  isSchoolName,
} from "@/lib/validate";

/** Step 2 answers. Field order follows Food Pharmer's Tally form. */
type Values = {
  schoolName: string;
  state: string;
  city: string;
  area: string;
  pincode: string;
  board: string;
  students: string;
  medium: string;
  dmIsMe: boolean;
  dmName: string;
  dmRole: string;
  dmPhone: string;
  dmEmail: string;
  coordinator: "" | "same" | "me" | "other";
  coName: string;
  coRole: string;
  coPhone: string;
  coEmail: string;
  classes: string[];
  dates: string;
  notes: string;
};
type Key = keyof Values;
type Account = NonNullable<SignupDraft["account"]>;

const empty: Values = {
  schoolName: "",
  state: "",
  city: "",
  area: "",
  pincode: "",
  board: "",
  students: "",
  medium: "",
  dmIsMe: false,
  dmName: "",
  dmRole: "",
  dmPhone: "",
  dmEmail: "",
  coordinator: "",
  coName: "",
  coRole: "",
  coPhone: "",
  coEmail: "",
  classes: [],
  dates: "",
  notes: "",
};

const roleLabel = (value: string) =>
  staffRoles.find((r) => r.value === value)?.label ?? "";

/** Answers with "This is me" filled in from step 1. */
function resolve(v: Values, me?: Account): Values {
  const out = { ...v };
  if (v.dmIsMe && me) {
    out.dmName = me.name;
    out.dmRole = roleLabel(me.role);
    out.dmPhone = me.phone;
    out.dmEmail = me.email;
  }
  if (v.coordinator === "me" && me) {
    out.coName = me.name;
    out.coRole = roleLabel(me.role);
    out.coPhone = me.phone;
    out.coEmail = me.email;
  }
  return out;
}

/** The questions that must be answered, given the choices so far. */
function requiredKeys(v: Values): Key[] {
  const keys: Key[] = [
    "schoolName",
    "state",
    "city",
    "area",
    "pincode",
    "board",
    "medium",
  ];
  if (!v.dmIsMe) keys.push("dmName", "dmRole", "dmPhone", "dmEmail");
  keys.push("coordinator");
  if (v.coordinator === "other") keys.push("coName", "coPhone", "coEmail");
  keys.push("classes");
  return keys;
}

function isAnswered(v: Values, k: Key) {
  const val = v[k];
  return Array.isArray(val) ? val.length > 0 : Boolean(String(val).trim());
}

/** Changes whenever the PIN code, state or city does. */
const placeKey = (v: Values) => [v.pincode, v.state, v.city.trim()].join("|");

function validate(v: Values, keptEmails: string[]): Errors<Key> {
  const e: Errors<Key> = {};
  const msg: Partial<Record<Key, string>> = {
    schoolName: "Please enter the school's name.",
    state: "Please choose the state.",
    city: "Please enter the city.",
    area: "Please enter the area or locality.",
    pincode: "Please enter the PIN code.",
    board: "Please choose the board.",
    medium: "Please choose the language medium.",
    dmName: "Please enter their name.",
    dmRole: "Please enter their role.",
    dmPhone: "Please enter their mobile number.",
    dmEmail: "Please enter their email.",
    coordinator: "Please choose one.",
    coName: "Please enter their name.",
    coPhone: "Please enter their mobile number.",
    coEmail: "Please enter their email.",
    classes: "Choose at least one.",
  };
  for (const k of requiredKeys(v)) if (!isAnswered(v, k)) e[k] = msg[k];
  if (!e.schoolName && !isSchoolName(v.schoolName))
    e.schoolName = "Please enter the school's name.";
  if (!e.pincode && !isPincode(v.pincode))
    e.pincode = "Please enter a 6-digit PIN code.";
  if (!e.dmPhone && !v.dmIsMe && !isIndianMobile(v.dmPhone))
    e.dmPhone = "Please enter a 10-digit mobile number.";
  if (!e.dmEmail && !v.dmIsMe && !isEmail(v.dmEmail))
    e.dmEmail = "Please enter a valid email address.";
  if (v.coordinator === "other") {
    if (!e.coPhone && !isIndianMobile(v.coPhone))
      e.coPhone = "Please enter a 10-digit mobile number.";
    if (!e.coEmail && !isEmail(v.coEmail))
      e.coEmail = "Please enter a valid email address.";
  }
  // Their own email was already checked in step 1.
  const typo = (email: string) =>
    emailTypoFix(email) && !keptEmails.includes(email)
      ? "Please check this email address."
      : undefined;
  if (!e.dmEmail && !v.dmIsMe) e.dmEmail = typo(v.dmEmail);
  if (!e.coEmail && v.coordinator === "other") e.coEmail = typo(v.coEmail);
  if (v.students && !/^0*[1-9]\d{0,4}$/.test(v.students.trim()))
    e.students = "Please enter a number, e.g. 800.";
  return e;
}

export function RegisterSchool() {
  const draft = useSignupDraft();
  if (draft === undefined) return <FormSkeleton rows={6} />;
  const saved = draft.school as Partial<Values> | undefined;
  return (
    <RegisterSchoolForm
      me={draft.account}
      initial={{
        ...empty,
        schoolName: draft.account?.schoolName ?? "",
        ...saved,
      }}
    />
  );
}

function RegisterSchoolForm({
  me,
  initial,
}: {
  me?: Account;
  initial: Values;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors<Key>>({});
  const [duplicates, setDuplicates] = useState<SchoolMatch[] | null>(null);

  const [keptEmails, setKeptEmails] = useState<string[]>([]);
  const [mismatch, setMismatch] = useState<{ key: string; text?: string }>();
  /** The PIN code, state and city they said are right anyway. */
  const [confirmedPlace, setConfirmedPlace] = useState("");
  const place = placeKey(values);
  const placeWarning =
    mismatch?.key === place && confirmedPlace !== place
      ? mismatch.text
      : undefined;

  // Once the PIN code, state and city are in, check they belong together.
  const { pincode, state, city } = values;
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

  // TODO(backend): ask Supabase for the schools at this PIN code.
  const atPincode = schoolsAtPincode(sampleSchools, values.pincode);

  const required = requiredKeys(values);
  const answered = required.filter((k) => isAnswered(values, k)).length;
  const percent = Math.round((answered / required.length) * 100);

  function update(patch: Partial<Values>) {
    const next = { ...values, ...patch };
    setValues(next);
    // Saved as they go, so closing the tab loses nothing.
    saveSignupDraft({ school: next });
    setErrors((e) => {
      const cleared = { ...e };
      for (const k of Object.keys(patch)) delete cleared[k as Key];
      return cleared;
    });
    setDuplicates(null);
  }

  const set = <K extends Key>(key: K, value: Values[K]) =>
    update({ [key]: value } as Partial<Values>);

  function finish(joinedExisting?: ListedSchool) {
    // TODO(backend): save the school to Supabase and link this account.
    const done = joinedExisting ?? {
      name: values.schoolName,
      area: values.area,
      city: values.city,
      pincode: values.pincode,
    };
    saveSignupDraft({
      school: undefined,
      joined: {
        schoolName: done.name,
        area: done.area,
        city: done.city,
        pincode: done.pincode,
        registeredNew: !joinedExisting,
      },
    });
    router.push("/dashboard");
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = validate(resolve(values, me), keptEmails);
    if (!next.pincode && placeWarning)
      next.pincode = "Please check the PIN code, state and city.";
    setErrors(next);
    if (hasErrors(next)) {
      const first = Object.keys(next).find((k) => next[k as Key]);
      const el =
        document.getElementById(`rs-${first}`) ??
        document.getElementsByName(first ?? "")[0];
      el?.focus();
      return;
    }
    // TODO(backend): run this check in Supabase.
    const dupes = findSimilarSchools(sampleSchools, values);
    if (dupes.length) {
      setDuplicates(dupes);
      return;
    }
    finish();
  }

  const text = (
    key: Key,
    props: {
      label: string;
      optional?: boolean;
      hint?: string;
      placeholder?: string;
      autoComplete?: string;
      type?: string;
      inputMode?: "numeric" | "email";
    },
  ) => (
    <Field
      id={`rs-${key}`}
      label={props.label}
      optional={props.optional}
      hint={props.hint}
      error={errors[key]}
    >
      <TextInput
        id={`rs-${key}`}
        type={props.type}
        inputMode={props.inputMode}
        placeholder={props.placeholder}
        autoComplete={props.autoComplete}
        value={values[key] as string}
        onChange={(e) => set(key, e.target.value as never)}
        {...describedBy(`rs-${key}`, {
          hint: Boolean(props.hint),
          error: errors[key],
        })}
      />
    </Field>
  );

  const phone = (key: "dmPhone" | "coPhone") => (
    <Field id={`rs-${key}`} label="Mobile number" error={errors[key]}>
      <PhoneInput
        id={`rs-${key}`}
        value={values[key]}
        onChange={(d) => set(key, d)}
        {...describedBy(`rs-${key}`, { error: errors[key] })}
      />
    </Field>
  );

  const email = (key: "dmEmail" | "coEmail") => (
    <EmailField
      id={`rs-${key}`}
      value={values[key]}
      onChange={(v) => set(key, v)}
      error={errors[key]}
      kept={keptEmails}
      onKeep={(v) => {
        setKeptEmails((k) => [...k, v]);
        setErrors((e) => ({ ...e, [key]: undefined }));
      }}
    />
  );

  const coordinatorOptions = [
    { value: "same", label: "Same as the decision maker" },
    ...(values.dmIsMe ? [] : [{ value: "me", label: "It's me" }]),
    { value: "other", label: "Someone else" },
  ];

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

      <FormSection number="01" title="About your school">
        {text("schoolName", {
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
              value={values.state}
              onChange={(e) =>
                update({
                  state: e.target.value,
                  city: cityForState(values.city, values.state, e.target.value),
                })
              }
              {...describedBy("rs-state", { error: errors.state })}
            />
          </Field>
          <Field id="rs-city" label="City or town" error={errors.city}>
            <CityInput
              id="rs-city"
              state={values.state}
              value={values.city}
              onChange={(c) => set("city", c)}
              {...describedBy("rs-city", { error: errors.city })}
            />
          </Field>
          {text("area", {
            label: "Area or locality",
            placeholder: "e.g. Hadapsar or Sector 45",
          })}
          <Field id="rs-pincode" label="School PIN code" error={errors.pincode}>
            <PincodeInput
              id="rs-pincode"
              value={values.pincode}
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
                  Already registered at {values.pincode}.
                </strong>{" "}
                If one of these is yours, join it. If not, carry on.
              </p>
              <SchoolPicker
                key={values.pincode}
                matches={atPincode}
                onJoin={finish}
              />
            </div>
          )}
        </div>
        <ChoiceGroup
          name="board"
          legend="School board"
          type="radio"
          columns={3}
          options={boards}
          value={values.board}
          onChange={(v) => set("board", v as string)}
          error={errors.board}
        />
        <ChoiceGroup
          name="medium"
          legend="Language medium of the school"
          type="radio"
          columns={3}
          options={languageMediums}
          value={values.medium}
          onChange={(v) => set("medium", v as string)}
          error={errors.medium}
        />
        {text("students", {
          label: "Approximate number of students in the school",
          optional: true,
          inputMode: "numeric",
          placeholder: "e.g. 800",
        })}
      </FormSection>

      <FormSection
        number="02"
        title="School decision maker"
        intro="The principal, director or trustee who approves the programme."
      >
        {me && (
          <label className="flex cursor-pointer items-center gap-3 rounded-card border border-ink/20 bg-paper px-4 py-3 text-[15px] has-checked:border-ink has-checked:bg-mustard-wash">
            <input
              type="checkbox"
              checked={values.dmIsMe}
              onChange={(e) =>
                update({
                  dmIsMe: e.target.checked,
                  // "It's me" disappears once they are the decision maker.
                  ...(e.target.checked && values.coordinator === "me"
                    ? { coordinator: "same" as const }
                    : {}),
                })
              }
              className="size-4 accent-ink"
            />
            This is me ({me.name})
          </label>
        )}
        {!values.dmIsMe && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              {text("dmName", { label: "Name" })}
              {text("dmRole", { label: "Role", placeholder: "e.g. Principal" })}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {phone("dmPhone")}
              {email("dmEmail")}
            </div>
          </>
        )}
      </FormSection>

      <FormSection
        number="03"
        title="Health Day coordinator"
        intro="The teacher or staff member who will run the class on the day. We'll train them online beforehand."
      >
        <ChoiceGroup
          name="coordinator"
          legend="Who is the coordinator?"
          type="radio"
          columns={coordinatorOptions.length === 3 ? 3 : 2}
          options={coordinatorOptions}
          value={values.coordinator}
          onChange={(v) => set("coordinator", v as Values["coordinator"])}
          error={errors.coordinator}
        />
        {values.coordinator === "other" && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              {text("coName", { label: "Name" })}
              {text("coRole", {
                label: "Role",
                optional: true,
                placeholder: "e.g. Science teacher",
              })}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {phone("coPhone")}
              {email("coEmail")}
            </div>
          </>
        )}
      </FormSection>

      <FormSection number="04" title="Planning">
        <ChoiceGroup
          name="classes"
          legend="Which classes would you like to take part?"
          type="checkbox"
          options={participatingClasses}
          value={values.classes}
          onChange={(v) => set("classes", v as string[])}
          error={errors.classes}
        />
        {text("dates", {
          label: "Preferred dates or weeks for the Health Day",
          optional: true,
          placeholder: "e.g. Second week of January",
        })}
        <Field
          id="rs-notes"
          label="Anything else you'd like us to know?"
          optional
        >
          <TextArea
            id="rs-notes"
            value={values.notes}
            onChange={(e) => set("notes", e.target.value)}
          />
        </Field>
      </FormSection>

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
          <SchoolPicker matches={duplicates} onJoin={finish} />
          <Button
            variant="outline"
            className="justify-self-start"
            onClick={() => finish()}
          >
            No, mine is different. Register it.
          </Button>
        </div>
      )}

      {!duplicates && (
        <Button type="submit" variant="mustard" size="lg" className="w-full">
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
