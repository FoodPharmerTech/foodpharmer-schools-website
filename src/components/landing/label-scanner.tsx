"use client";

import { ScanSearch, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { sampleLabel } from "@/content/landing";
import { cn } from "@/lib/cn";

type Phase = "idle" | "scanning" | "found";

const sugarCount = sampleLabel.ingredients.filter((i) => i.sugar).length;

// Stagger: each sugar word is circled 180 ms after the previous one.
const circleDelays = sampleLabel.ingredients.map(
  (ing, i) =>
    sampleLabel.ingredients.slice(0, i).filter((x) => x.sugar).length *
    (ing.sugar ? 180 : 0),
);

/**
 * The hero demo: a food label that "scans" itself and circles every name
 * for sugar, which is the skill the class teaches. Plays once on load
 * (unless the visitor prefers reduced motion); the button replays it.
 */
export function LabelScanner({ className }: { className?: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const scan = useCallback(() => {
    clearTimers();
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      setPhase("found");
      return;
    }
    setPhase("scanning");
    timers.current.push(window.setTimeout(() => setPhase("found"), 1100));
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!reduced) timers.current.push(window.setTimeout(scan, 900));
    return clearTimers;
  }, [scan]);

  const found = phase === "found";

  return (
    <figure
      className={cn(
        "relative rounded-sticker-lg border-[3px] border-ink bg-paper p-5 shadow-sticker-lg sm:p-7",
        className,
      )}
    >
      <figcaption className="flex items-baseline justify-between gap-4 border-b-[6px] border-ink pb-2">
        <span className="text-xl font-extrabold font-display sm:text-2xl">
          {sampleLabel.product}
        </span>
        <span className="shrink-0 font-hand text-base text-ink-soft">
          sample label
        </span>
      </figcaption>

      <dl className="mt-3 text-[15px] sm:text-base">
        {sampleLabel.nutrition.map((row) => (
          <div
            key={row.name}
            className={cn(
              "-mx-2 flex justify-between border-b border-ink/25 px-2 py-1.5 transition-colors duration-500",
              row.sugar && found && "rounded-md bg-mustard font-bold",
            )}
          >
            <dt>{row.name}</dt>
            <dd className="tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="relative mt-4 overflow-hidden rounded-xl bg-mustard-wash p-4">
        <p className="text-[15px] leading-[2.1] sm:text-base">
          <strong className="font-bold">Ingredients: </strong>
          {sampleLabel.ingredients.map((ing, i) => {
            const isSugar = Boolean(ing.sugar);
            const delay = circleDelays[i];
            return (
              <span key={ing.text}>
                <span
                  className={cn(
                    "relative inline-block transition-colors duration-300",
                    isSugar && found && "font-bold text-avoid",
                  )}
                  style={{ transitionDelay: `${delay}ms` }}
                >
                  {ing.text}
                  {isSugar && (
                    <svg
                      aria-hidden
                      viewBox="0 0 100 40"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute -top-1.5 -left-2.5 h-[calc(100%+0.75rem)] w-[calc(100%+1.25rem)] overflow-visible"
                    >
                      <path
                        d="M8 22C6 8 40 3 70 5s32 14 22 24-58 12-78 2C4 25 8 13 30 8"
                        fill="none"
                        stroke="var(--color-avoid)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        pathLength={1}
                        style={{
                          strokeDasharray: 1,
                          strokeDashoffset: found ? 0 : 1,
                          transition: found
                            ? `stroke-dashoffset 450ms ease-out ${delay}ms`
                            : "none",
                        }}
                      />
                    </svg>
                  )}
                </span>
                {i < sampleLabel.ingredients.length - 1 && ", "}
              </span>
            );
          })}
        </p>

        {phase === "scanning" && (
          <div
            aria-hidden
            className="absolute inset-x-0 h-12 animate-scan border-b-[3px] border-ink bg-gradient-to-b from-transparent to-mustard/70"
          />
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p
          aria-live="polite"
          className={cn(
            "font-hand text-xl leading-snug text-avoid transition-opacity duration-500 sm:text-2xl",
            found ? "opacity-100" : "opacity-0",
          )}
        >
          {found && `${sugarCount} names for sugar!`}
        </p>
        <button
          type="button"
          onClick={scan}
          disabled={phase === "scanning"}
          className="inline-flex h-11 sticker-press items-center gap-2 rounded-full border-2 border-ink bg-mustard px-4 text-[15px] font-semibold shadow-sticker-sm focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:opacity-60"
        >
          {found ? (
            <RotateCcw aria-hidden className="size-4" />
          ) : (
            <ScanSearch aria-hidden className="size-4" />
          )}
          {found ? "Scan again" : "Find the hidden sugar"}
        </button>
      </div>
    </figure>
  );
}
