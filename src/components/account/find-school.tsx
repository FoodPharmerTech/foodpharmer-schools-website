"use client";

import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { SchoolList } from "@/components/account/school-list";
import { FormSkeleton } from "@/components/account/signup-start";
import { Button } from "@/components/brand/button";
import { CityInput } from "@/components/forms/city-input";
import {
  Field,
  PincodeInput,
  Select,
  TextInput,
} from "@/components/forms/fields";
import {
  type ListedSchool,
  indianStates,
  sampleSchools,
} from "@/content/registration";
import { cityForState, searchSchools } from "@/lib/school-match";
import { isPincode } from "@/lib/validate";
import { saveSignupDraft, useSignupDraft } from "@/lib/signup-draft";

/**
 * After step 1: join a school a colleague already registered, or register
 * a new one. The principal is emailed when someone joins (backend step).
 */
export function FindSchool() {
  const draft = useSignupDraft();
  if (draft === undefined) return <FormSkeleton rows={3} />;
  return <FindSchoolForm initialName={draft.account?.schoolName ?? ""} />;
}

function FindSchoolForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const canSearch =
    isPincode(pincode) ||
    (name.trim().length >= 2 && Boolean(state && city.trim()));

  // TODO(backend): search registered schools in Supabase instead.
  const results = useMemo(
    () => searchSchools(sampleSchools, { name, state, city, pincode }),
    [name, state, city, pincode],
  );

  function join(school: ListedSchool) {
    // TODO(backend): link this account to the school, email the principal.
    saveSignupDraft({
      joined: {
        schoolName: school.name,
        area: school.area,
        city: school.city,
        pincode: school.pincode,
        registeredNew: false,
      },
    });
    router.push("/dashboard");
  }

  /**
   * Search boxes may be half-filled when they give up, so nothing typed
   * here is copied into the full form; it asks for everything itself.
   */
  function registerNew() {
    router.push("/signup/school/new");
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-5">
        <Field id="fs-name" label="School name">
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted"
            />
            <TextInput
              id="fs-name"
              type="search"
              className="pl-12"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
              }}
            />
          </div>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="fs-state" label="State">
            <Select
              id="fs-state"
              placeholder="Choose a state"
              options={indianStates}
              value={state}
              onChange={(e) => {
                setCity(cityForState(city, state, e.target.value));
                setState(e.target.value);
              }}
            />
          </Field>
          <Field id="fs-city" label="City or town">
            <CityInput
              id="fs-city"
              state={state}
              value={city}
              onChange={(c) => {
                setCity(c);
              }}
            />
          </Field>
          <Field id="fs-pincode" label="School PIN code" optional>
            <PincodeInput
              id="fs-pincode"
              value={pincode}
              onChange={setPincode}
            />
          </Field>
        </div>
      </div>

      <section aria-labelledby="fs-results-title" aria-live="polite">
        <h2 id="fs-results-title" className="mb-3 eyebrow text-ink-muted">
          {!canSearch
            ? "Fill in the name, state and city, or just the PIN code"
            : results.length
              ? `${results.length} ${results.length === 1 ? "school" : "schools"} found`
              : "No registered school matches yet"}
        </h2>

        {results.length > 0 && <SchoolList matches={results} onJoin={join} />}
      </section>

      <div className="rounded-card border border-dashed border-ink/25 bg-cream p-5 sm:p-6">
        <p className="font-display text-xl font-medium">
          Can&rsquo;t find your school?
        </p>
        <p className="mt-1 text-[15px] text-ink-soft">
          You may be the first from your school. Register it in about two
          minutes.
        </p>
        <Button variant="mustard" className="mt-4" onClick={registerNew}>
          Register your school <ArrowRight aria-hidden className="size-4" />
        </Button>
      </div>
    </div>
  );
}
