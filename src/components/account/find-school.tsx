"use client";

import { ArrowRight, Building2, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormSkeleton } from "@/components/account/signup-start";
import { Button } from "@/components/brand/button";
import { Field, Select, TextInput } from "@/components/forms/fields";
import {
  type ListedSchool,
  indianStates,
  nameSimilarity,
  sampleSchools,
} from "@/content/registration";
import { cn } from "@/lib/cn";
import { saveSignupDraft, useSignupDraft } from "@/lib/signup-draft";

const norm = (s: string) => s.trim().toLowerCase();

/** Schools that loosely match the typed name, place filters applied. */
export function searchSchools(
  list: ListedSchool[],
  q: { name: string; state: string; city: string },
) {
  const name = norm(q.name);
  if (name.length < 2 || !q.state || !q.city.trim()) return [];
  return list
    .filter((s) => s.state === q.state)
    .filter((s) => norm(s.city).includes(norm(q.city)))
    .map((s) => ({
      school: s,
      score: norm(s.name).includes(name) ? 1 : nameSimilarity(s.name, q.name),
    }))
    .filter((r) => r.score >= 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.school);
}

/**
 * After step 1: join a school a colleague already registered, or register
 * a new one. The principal is emailed when someone joins (backend step).
 */
export function FindSchool() {
  const draft = useSignupDraft();
  if (draft === undefined) return <FormSkeleton rows={3} />;
  const saved = draft.school as
    { schoolName?: string; state?: string; city?: string } | undefined;
  return (
    <FindSchoolForm
      savedSchool={draft.school}
      initial={{
        name: saved?.schoolName || draft.account?.schoolName || "",
        state: saved?.state ?? "",
        city: saved?.city ?? "",
      }}
    />
  );
}

function FindSchoolForm({
  initial,
  savedSchool,
}: {
  initial: { name: string; state: string; city: string };
  savedSchool?: Record<string, unknown>;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [state, setState] = useState(initial.state);
  const [city, setCity] = useState(initial.city);
  const placeChosen = Boolean(state && city.trim());
  const [picked, setPicked] = useState<ListedSchool | null>(null);

  // TODO(backend): search registered schools in Supabase instead.
  const results = useMemo(
    () => searchSchools(sampleSchools, { name, state, city }),
    [name, state, city],
  );

  function join(school: ListedSchool) {
    // TODO(backend): link this account to the school, email the principal.
    saveSignupDraft({
      joined: {
        schoolName: school.name,
        city: school.city,
        registeredNew: false,
      },
    });
    router.push("/dashboard");
  }

  /** Carry what they typed into the full form, so it isn't asked twice. */
  function registerNew() {
    saveSignupDraft({
      school: {
        ...savedSchool,
        schoolName: name.trim(),
        state,
        city: city.trim(),
      },
    });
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
                setPicked(null);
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
                setState(e.target.value);
                setPicked(null);
              }}
            />
          </Field>
          <Field id="fs-city" label="City">
            <TextInput
              id="fs-city"
              autoComplete="address-level2"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setPicked(null);
              }}
            />
          </Field>
        </div>
      </div>

      <section aria-labelledby="fs-results-title" aria-live="polite">
        <h2 id="fs-results-title" className="mb-3 eyebrow text-ink-muted">
          {name.trim().length < 2
            ? "Type your school's name to search"
            : !placeChosen
              ? "Choose your state and city to see matches"
              : results.length
                ? `${results.length} ${results.length === 1 ? "school" : "schools"} found`
                : "No registered school matches yet"}
        </h2>

        {results.length > 0 && (
          <ul className="grid gap-2">
            {results.map((s) => {
              const isPicked = picked?.id === s.id;
              return (
                <li
                  key={s.id}
                  className={cn(
                    "rounded-card border bg-paper transition-colors",
                    isPicked ? "border-ink bg-mustard-wash" : "border-line",
                  )}
                >
                  <div className="flex items-center gap-4 p-4">
                    <Building2
                      aria-hidden
                      className="size-5 shrink-0 text-ink-muted"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink">{s.name}</p>
                      <p className="text-sm text-ink-muted">
                        {s.city}, {s.state}
                      </p>
                    </div>
                    {!isPicked && (
                      <Button variant="outline" onClick={() => setPicked(s)}>
                        Select
                      </Button>
                    )}
                  </div>
                  {isPicked && (
                    <div className="flex flex-col gap-3 border-t border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[15px] text-ink-soft">
                        Join <strong className="text-ink">{s.name}</strong>?
                        Your principal will be told you joined.
                      </p>
                      <div className="flex gap-2">
                        <Button variant="link" onClick={() => setPicked(null)}>
                          Cancel
                        </Button>
                        <Button variant="ink" onClick={() => join(s)}>
                          Yes, join
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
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
