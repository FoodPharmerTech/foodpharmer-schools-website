"use client";

import { ArrowRight, Check, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  SchoolList,
  joinNote,
  placeOf,
} from "@/components/account/school-list";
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
import { joinSchool } from "@/app/actions/school";
import { type ListedSchool, indianStates } from "@/content/registration";
import { fetchPincodePlace } from "@/lib/pincode-place";
import {
  type SchoolSearch,
  cityForState,
  searchSchools,
} from "@/lib/school-match";
import { cn } from "@/lib/cn";
import { clearSignupDraft } from "@/lib/signup-draft";
import { useSchoolsIn } from "@/lib/use-schools";
import { isPincode } from "@/lib/validate";

/** Schools shown before "Show all". */
const FIRST = 8;

type Lookup = "idle" | "loading" | "found" | "unknown" | "failed";

/**
 * After step 1: join a school a colleague already registered, or register
 * a new one. Place first (the PIN code fills in state and city), then the
 * name, which narrows the list as they type.
 */
export function FindSchool() {
  const router = useRouter();
  const [pincode, setPincode] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [lookup, setLookup] = useState<Lookup>("idle");
  const [nearby, setNearby] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  /** Tapped in the list. Its name then sits in the name box, in green. */
  const [chosen, setChosen] = useState<ListedSchool | null>(null);
  const latestPincode = useRef("");
  /** State and city came from the PIN code, not from the person. */
  const filledIn = useRef(false);
  const [filledCity, setFilledCity] = useState("");
  const cityEdited = lookup === "found" && city !== filledCity;
  const schools = useSchoolsIn(state);
  const [joinError, setJoinError] = useState<string>();

  // A PIN code we can't place is no use for "nearby": go by the city then,
  // unless a school is registered at exactly that PIN code.
  const unplaced =
    (lookup === "unknown" || lookup === "failed") &&
    !schools.some((s) => s.pincode === pincode);
  const searchPincode = unplaced ? "" : pincode;

  const search = useMemo(
    () =>
      searchSchools(schools, {
        name,
        state,
        city,
        pincode: searchPincode,
        nearby,
        cityEdited,
      }),
    [schools, name, state, city, searchPincode, nearby, cityEdited],
  );
  const shown = showAll ? search.matches : search.matches.slice(0, FIRST);

  /** Don't leave the last PIN code's city next to one we can't place. */
  function clearFilledIn() {
    if (!filledIn.current) return;
    filledIn.current = false;
    setState("");
    setCity("");
  }

  /** A changed box means a new search, so drop the school chosen before. */
  function startOver() {
    setShowAll(false);
    if (!chosen) return;
    setChosen(null);
    setName("");
  }

  function choose(school: ListedSchool) {
    setChosen(school);
    setName(school.name);
  }

  function clearName() {
    // Draw the empty box first, so it can take the cursor straight away.
    flushSync(() => {
      setChosen(null);
      setName("");
      setShowAll(false);
    });
    document.getElementById("fs-name")?.focus();
  }

  async function changePincode(next: string) {
    if (next === latestPincode.current) return;
    latestPincode.current = next;
    setPincode(next);
    setNearby([]);
    startOver();
    if (!isPincode(next)) {
      setLookup("idle");
      return;
    }
    setLookup("loading");
    try {
      const place = await fetchPincodePlace(next);
      // They may have typed another PIN code while this one was loading.
      if (latestPincode.current !== next) return;
      setLookup(place ? "found" : "unknown");
      if (!place) {
        clearFilledIn();
        return;
      }
      filledIn.current = true;
      setNearby(place.nearby);
      setState(place.state);
      setCity(place.city);
      setFilledCity(place.city);
    } catch {
      if (latestPincode.current !== next) return;
      setLookup("failed");
      clearFilledIn();
    }
  }

  async function join(school: ListedSchool) {
    setJoinError(undefined);
    const result = await joinSchool(school.id);
    if (!result.ok) {
      setJoinError(result.error);
      return;
    }
    clearSignupDraft();
    router.push("/dashboard");
    router.refresh();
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
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="fs-pincode"
          label="School PIN code"
          hint={pincodeHint[lookup]}
          className="sm:col-span-2"
        >
          <PincodeInput
            id="fs-pincode"
            value={pincode}
            onChange={changePincode}
            {...describedBy("fs-pincode", { hint: true })}
          />
        </Field>
        <Field id="fs-state" label="State">
          <Select
            id="fs-state"
            placeholder="Choose a state"
            options={indianStates}
            value={state}
            onChange={(e) => {
              setCity(cityForState(city, state, e.target.value));
              setState(e.target.value);
              filledIn.current = false;
              startOver();
            }}
          />
        </Field>
        <Field id="fs-city" label="City, town or district">
          <CityInput
            id="fs-city"
            state={state}
            value={city}
            onChange={(c) => {
              setCity(c);
              filledIn.current = false;
              startOver();
            }}
          />
        </Field>
        <Field id="fs-name" label="School name" className="sm:col-span-2">
          {chosen ? (
            // Not an input: long names must wrap on phones, not be cut off.
            <div className="flex min-h-12 items-center gap-3 rounded-card border border-leaf bg-paper pl-4 ring-3 ring-leaf/20">
              <Check aria-hidden className="size-5 shrink-0 text-leaf-ink" />
              <p className="min-w-0 flex-1 py-2.5 leading-snug font-semibold text-ink">
                {chosen.name}
              </p>
              <button
                type="button"
                onClick={clearName}
                aria-label={`Remove ${chosen.name}`}
                className={clearStyle}
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted"
              />
              <TextInput
                id="fs-name"
                type="search"
                className="pr-12 pl-12 [&::-webkit-search-cancel-button]:hidden"
                placeholder="Start typing the name"
                autoComplete="off"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setShowAll(false);
                }}
              />
              {name && (
                <button
                  type="button"
                  onClick={clearName}
                  aria-label="Clear the school name"
                  className={cn(clearStyle, "absolute top-0 right-0")}
                >
                  <X aria-hidden className="size-5" />
                </button>
              )}
            </div>
          )}
          <div role="status" className="empty:hidden">
            {chosen && (
              <p className="text-sm font-medium text-leaf-ink">
                {placeOf(chosen)}. {joinNote}
              </p>
            )}
          </div>
        </Field>
      </div>

      {chosen ? (
        <div className="grid gap-3">
          {joinError && <Notice tone="error">{joinError}</Notice>}
          <Button
            variant="mustard"
            size="lg"
            className="w-full"
            autoFocus
            onClick={() => join(chosen)}
          >
            Join this school <ArrowRight aria-hidden className="size-5" />
          </Button>
        </div>
      ) : (
        <>
          <section aria-labelledby="fs-results-title" aria-live="polite">
            <h2 id="fs-results-title" className="mb-3 eyebrow text-ink-muted">
              {resultsTitle(search, lookup)}
            </h2>
            {shown.length > 0 && (
              <SchoolList matches={shown} onChoose={choose} />
            )}
            {search.matches.length > shown.length && (
              <Button
                variant="outline"
                className="mt-3 w-full"
                onClick={() => setShowAll(true)}
              >
                Show all {search.matches.length} schools
              </Button>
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
        </>
      )}
    </div>
  );
}

const clearStyle =
  "inline-flex size-12 shrink-0 cursor-pointer items-center justify-center text-ink-muted hover:text-ink";

const pincodeHint: Record<Lookup, string> = {
  idle: "Start here. We'll fill in the state and city for you.",
  loading: "Looking up your PIN code…",
  found: "We filled in the state and city. You can change them below.",
  unknown:
    "We don't know this PIN code. Check it, or choose the state and city.",
  failed: "We couldn't look this up. Please choose the state and city.",
};

function resultsTitle(search: SchoolSearch, lookup: Lookup) {
  const count = search.matches.length;
  if (!search.by)
    return lookup === "unknown" || lookup === "failed"
      ? "Choose the state and city to see schools"
      : "Enter your school's PIN code first to search";
  if (search.by === "pincode" && lookup === "loading" && !count)
    return "Looking for schools…";
  const place = search.by === "pincode" ? "near this PIN code" : "in this city";
  if (!count) return `No registered schools ${place} yet`;
  if (search.nameMissed) return `No school by that name. Others ${place}:`;
  return `${count} ${count === 1 ? "school" : "schools"} found`;
}
