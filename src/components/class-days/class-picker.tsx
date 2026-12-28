"use client";

import { LEVELS } from "@/lib/classes";
import { cn } from "@/lib/cn";

/**
 * Which classes a class day is for. Grouped, because juniors and seniors
 * watch different videos. `id` is on the first box, for focus on an error.
 */
export function ClassPicker({
  id,
  value,
  onChange,
  error,
}: {
  id: string;
  value: number[];
  onChange: (classes: number[]) => void;
  error?: string;
}) {
  return (
    <fieldset
      className="grid gap-3"
      aria-describedby={error ? `${id}-error` : `${id}-hint`}
    >
      <legend className="mb-1 text-[15px] font-semibold text-ink">
        Which classes is it for?
      </legend>
      <p id={`${id}-hint`} className="-mt-1 text-sm text-ink-muted">
        Choose every class taking part. Juniors and seniors watch different
        videos.
      </p>
      {LEVELS.map((l) => (
        <div key={l.level} className="grid gap-1.5">
          <span className="text-sm text-ink-soft">{l.name}</span>
          <div className="flex flex-wrap gap-2">
            {l.classes.map((c) => (
              <label
                key={c}
                className={cn(
                  "grid size-11 cursor-pointer place-items-center rounded-card border bg-paper text-[15px] font-semibold text-ink transition-colors hover:border-ink/50",
                  "has-checked:border-ink has-checked:bg-mustard has-focus-visible:ring-3 has-focus-visible:ring-mustard/50",
                  error ? "border-chilli/60" : "border-ink/20",
                )}
              >
                <input
                  id={c === 1 ? id : undefined}
                  type="checkbox"
                  aria-label={`Class ${c}`}
                  className="sr-only"
                  checked={value.includes(c)}
                  onChange={() =>
                    onChange(
                      value.includes(c)
                        ? value.filter((x) => x !== c)
                        : [...value, c],
                    )
                  }
                />
                {c}
              </label>
            ))}
          </div>
        </div>
      ))}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-chilli">
          {error}
        </p>
      )}
    </fieldset>
  );
}
