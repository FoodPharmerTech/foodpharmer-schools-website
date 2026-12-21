"use client";

import { ArrowRight, Building2, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/brand/button";
import type { ListedSchool } from "@/content/registration";
import { type SchoolMatch, schoolPlace } from "@/lib/school-match";

/** Said in green wherever a school has been chosen. */
export const joinNote = "Your principal will be informed that you have joined.";

/** "Baner, Pune". PIN codes are left out of lists on purpose. */
export const placeOf = (s: ListedSchool) =>
  schoolPlace({ area: s.area, city: s.city });

/**
 * Registered schools to choose from: tap one to choose it. The area and
 * city are always shown, so nobody picks the wrong branch.
 */
export function SchoolList({
  matches,
  onChoose,
}: {
  matches: SchoolMatch[];
  onChoose: (school: ListedSchool) => void;
}) {
  return (
    <ul className="grid gap-2">
      {matches.map(({ school: s, kind }) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => onChoose(s)}
            className="flex w-full cursor-pointer items-center gap-4 rounded-card border border-line bg-paper p-4 text-left transition-colors hover:border-ink hover:bg-mustard-wash focus-visible:border-ink"
          >
            <Building2
              aria-hidden
              className="size-5 shrink-0 text-ink-muted max-sm:hidden"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ink">{s.name}</span>
              <span className="block text-sm text-ink-muted">{placeOf(s)}</span>
              {kind === "branch" && (
                <span className="mt-1 block text-sm font-medium text-mustard-ink">
                  Check the school&rsquo;s area before joining.
                </span>
              )}
              {kind === "nearby" && (
                <span className="mt-1 block text-sm text-ink-muted">
                  Close to your PIN code
                </span>
              )}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** The same list where there is no name box to put the choice in. */
export function SchoolPicker({
  matches,
  onJoin,
}: {
  matches: SchoolMatch[];
  onJoin: (school: ListedSchool) => void;
}) {
  const [chosen, setChosen] = useState<ListedSchool | null>(null);
  if (!chosen) return <SchoolList matches={matches} onChoose={setChosen} />;
  return (
    <div className="rounded-card border border-leaf bg-paper p-4 ring-3 ring-leaf/20">
      <div className="flex items-start gap-3">
        <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-leaf-ink" />
        <div className="min-w-0 flex-1" role="status">
          <p className="font-semibold text-ink">{chosen.name}</p>
          <p className="text-sm text-ink-muted">{placeOf(chosen)}</p>
          <p className="mt-1 text-sm font-medium text-leaf-ink">{joinNote}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button variant="ink" autoFocus onClick={() => onJoin(chosen)}>
          Join this school <ArrowRight aria-hidden className="size-4" />
        </Button>
        <Button variant="link" onClick={() => setChosen(null)}>
          Remove
        </Button>
      </div>
    </div>
  );
}
