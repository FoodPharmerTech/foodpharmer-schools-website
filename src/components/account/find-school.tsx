"use client";

import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { SchoolList } from "@/components/account/school-list";
import { Button } from "@/components/brand/button";
import { CityInput } from "@/components/forms/city-input";
import {
  Field,
  PincodeInput,
  Select,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import {
  type ListedSchool,
  indianStates,
  sampleSchools,
} from "@/content/registration";
import { fetchPincodePlace } from "@/lib/pincode-place";
import {
  type SchoolSearch,
  cityForState,
  searchSchools,
} from "@/lib/school-match";
import { saveSignupDraft } from "@/lib/signup-draft";
import { isPincode } from "@/lib/validate";

/** Schools shown before "Show all". */
const FIRST = 8;

type Lookup = "idle" | "loading" | "found" | "unknown" | "failed";

/**
 * After step 1: join a school a colleague already registered, or register
 * a new one. Place first (the PIN code fills in state and city), then the
 * name, which narrows the list as they type. The principal is emailed when
 * someone joins (backend step).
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
  const latestPincode = useRef("");
  /** State and city came from the PIN code, not from the person. */
  const filledIn = useRef(false);
  const [filledCity, setFilledCity] = useState("");
  const cityEdited = lookup === "found" && city !== filledCity;

  // A PIN code we can't place is no use for "nearby": go by the city then,
  // unless a school is registered at exactly that PIN code.
  const unplaced =
    (lookup === "unknown" || lookup === "failed") &&
    !sampleSchools.some((s) => s.pincode === pincode);
  const searchPincode = unplaced ? "" : pincode;

  // TODO(backend): search registered schools in Supabase instead.
  const search = useMemo(
    () =>
      searchSchools(sampleSchools, {
        name,
        state,
        city,
        pincode: searchPincode,
        nearby,
        cityEdited,
      }),
    [name, state, city, searchPincode, nearby, cityEdited],
  );
  const shown = showAll ? search.matches : search.matches.slice(0, FIRST);

  /** Don't leave the last PIN code's city next to one we can't place. */
  function clearFilledIn() {
    if (!filledIn.current) return;
    filledIn.current = false;
    setState("");
    setCity("");
  }

  async function changePincode(next: string) {
    if (next === latestPincode.current) return;
    latestPincode.current = next;
    setPincode(next);
    setNearby([]);
    setShowAll(false);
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
              setShowAll(false);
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
              setShowAll(false);
            }}
          />
        </Field>
        <Field id="fs-name" label="School name" className="sm:col-span-2">
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted"
            />
            <TextInput
              id="fs-name"
              type="search"
              className="pl-12"
              placeholder="Start typing the name"
              autoComplete="off"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setShowAll(false);
              }}
            />
          </div>
        </Field>
      </div>

      <section aria-labelledby="fs-results-title" aria-live="polite">
        <h2 id="fs-results-title" className="mb-3 eyebrow text-ink-muted">
          {resultsTitle(search, lookup)}
        </h2>
        {shown.length > 0 && <SchoolList matches={shown} onJoin={join} />}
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
    </div>
  );
}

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
