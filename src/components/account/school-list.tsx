"use client";

import { Building2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/brand/button";
import type { ListedSchool } from "@/content/registration";
import { cn } from "@/lib/cn";
import { type SchoolMatch, schoolPlace } from "@/lib/school-match";

/**
 * Registered schools to pick from. The area and city are always shown, and
 * joining takes a second tap, so nobody joins the wrong branch.
 */
export function SchoolList({
  matches,
  onJoin,
}: {
  matches: SchoolMatch[];
  onJoin: (school: ListedSchool) => void;
}) {
  const [pickedId, setPickedId] = useState<string | null>(null);

  return (
    <ul className="grid gap-2">
      {matches.map(({ school: s, kind }) => {
        const place = schoolPlace({ area: s.area, city: s.city });
        const isPicked = pickedId === s.id;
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
                className="size-5 shrink-0 text-ink-muted max-sm:hidden"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{s.name}</p>
                <p className="text-sm text-ink-muted">{place}</p>
                {kind === "branch" && (
                  <p className="mt-1 text-sm font-medium text-mustard-ink">
                    Check the school&rsquo;s area before joining.
                  </p>
                )}
                {kind === "nearby" && (
                  <p className="mt-1 text-sm text-ink-muted">
                    Close to your PIN code
                  </p>
                )}
              </div>
              {!isPicked && (
                <Button
                  variant="outline"
                  aria-label={`Select ${s.name}, ${place}`}
                  onClick={() => setPickedId(s.id)}
                >
                  Select
                </Button>
              )}
            </div>
            {isPicked && (
              <div className="flex flex-col gap-3 border-t border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[15px] text-ink-soft">
                  Join{" "}
                  <strong className="text-ink">
                    {s.name}, {s.area}
                  </strong>
                  ? Your principal will be told you joined.
                </p>
                <div className="flex shrink-0 gap-2">
                  <Button variant="link" onClick={() => setPickedId(null)}>
                    Cancel
                  </Button>
                  <Button variant="ink" onClick={() => onJoin(s)}>
                    Yes, join
                  </Button>
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
