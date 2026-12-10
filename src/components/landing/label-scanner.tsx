"use client";

import { RotateCcw, ScanSearch } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { sampleLabel } from "@/content/landing";
import { cn } from "@/lib/cn";

type Phase = "idle" | "scanning" | "found";

// Stagger: each of the top ingredients is circled 220 ms after the last.
const markDelays = sampleLabel.ingredients.map((ing, i) =>
  ing.top ? i * 220 : 0,
);

/**
 * A real-looking "Nutrition Information" panel that scans itself and circles
 * the first three ingredients, which make up most of the packet: the skill
 * the class teaches. Plays once on load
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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
    if (!reduced) timers.current.push(window.setTimeout(scan, 1200));
    return clearTimers;
  }, [scan]);

  const found = phase === "found";

  return (
    <figure
      className={cn(
        "relative border-2 border-ink bg-paper p-4 shadow-[0_24px_60px_-20px_rgb(17_17_16/0.35)] sm:p-5",
        className,
      )}
    >
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="text-lg leading-tight font-extrabold">
          Nutrition Information
        </span>
        <span className="shrink-0 eyebrow text-[10px]! text-ink-muted">
          Sample
        </span>
      </figcaption>
      <p className="text-[13px] text-ink-soft">
        {sampleLabel.product} · per 100 g
      </p>

      <dl className="mt-2 border-t-8 border-ink text-[14px]">
        {sampleLabel.nutrition.map((row) => (
          <div
            key={row.name}
            className="flex justify-between border-b border-ink/40 px-1 py-1"
          >
            <dt>{row.name}</dt>
            <dd className="tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>

      <div className="relative mt-3 overflow-y-clip border-t-4 border-ink pt-2">
        <p className="text-[13px] leading-[2.2]">
          <strong>Ingredients: </strong>
          {sampleLabel.ingredients.map((ing, i) => {
            const isTop = Boolean(ing.top);
            return (
              <span key={ing.text}>
                <span
                  className={cn(
                    "relative inline-block transition-colors duration-300",
                    isTop && found && "font-bold text-avoid",
                  )}
                  style={{ transitionDelay: `${markDelays[i]}ms` }}
                >
                  {ing.text}
                  {isTop && (
                    // Hand-drawn pen circle, like a teacher marking the label.
                    <svg
                      aria-hidden
                      viewBox="0 0 100 40"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute -top-1 -left-2 h-[calc(100%+0.5rem)] w-[calc(100%+1rem)] overflow-visible"
                      // Revealed left to right, like a pen going round it.
                      style={{
                        clipPath: found
                          ? "inset(-4px -4px -4px -4px)"
                          : "inset(-4px 100% -4px -4px)",
                        transition: found
                          ? `clip-path 500ms ease-out ${markDelays[i]}ms`
                          : "none",
                      }}
                    >
                      <path
                        d="M12 5C40 1 78 2 92 6C99 11 99 30 92 35C78 40 22 40 8 35C1 30 1 11 8 6C10 5 16 3 24 3"
                        fill="none"
                        stroke="var(--color-avoid)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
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
            className="absolute inset-x-0 h-10 animate-scan border-b-2 border-mustard-deep bg-gradient-to-b from-transparent to-mustard/40"
          />
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
        <p aria-live="polite" className="text-[14px] font-semibold text-avoid">
          {found ? "Mostly maida, sugar and palm oil" : " "}
        </p>
        <button
          type="button"
          onClick={scan}
          disabled={phase === "scanning"}
          className="inline-flex h-9 items-center gap-2 rounded-card bg-ink px-3 eyebrow text-paper transition-colors hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:opacity-60"
        >
          {found ? (
            <RotateCcw aria-hidden className="size-3.5" />
          ) : (
            <ScanSearch aria-hidden className="size-3.5" />
          )}
          {found ? "Scan again" : "Check the top 3"}
        </button>
      </div>
    </figure>
  );
}
