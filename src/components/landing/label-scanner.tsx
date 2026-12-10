"use client";

import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { sampleLabel } from "@/content/landing";
import { cn } from "@/lib/cn";

type Phase = "ask" | "scanning" | "found";

// Stagger: each of the top ingredients is circled 220 ms after the last.
const markDelays = sampleLabel.ingredients.map((ing, i) =>
  ing.top ? i * 220 : 0,
);

/**
 * A real-looking "Nutrition Information" panel with a one-question quiz:
 * what is this "chocolate" biscuit mostly made of? After an answer it scans
 * the label and circles the first three ingredients, which make up most of
 * the packet: the skill the class teaches.
 */
export function LabelScanner({ className }: { className?: string }) {
  const [phase, setPhase] = useState<Phase>("ask");
  const [picked, setPicked] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function choose(option: string) {
    setPicked(option);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("found");
      return;
    }
    setPhase("scanning");
    timer.current = window.setTimeout(() => setPhase("found"), 1100);
  }

  function reset() {
    window.clearTimeout(timer.current);
    setPicked(null);
    setPhase("ask");
  }

  const found = phase === "found";
  const correct = picked === sampleLabel.answer;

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

      {/* The quiz */}
      <div className="mt-4 border-t border-line pt-3" aria-live="polite">
        {phase === "ask" ? (
          <>
            <p className="text-[15px] leading-snug font-semibold">
              {sampleLabel.question}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {sampleLabel.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => choose(option)}
                  className="h-10 rounded-card border border-ink/25 text-[14px] font-semibold transition-colors hover:border-ink hover:bg-mustard-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        ) : phase === "scanning" ? (
          <p className="py-2 text-[14px] text-ink-muted">Reading the label…</p>
        ) : (
          <div className="flex items-start justify-between gap-3">
            <p className="text-[14px] leading-snug">
              <strong className={correct ? "text-daily" : "text-avoid"}>
                {correct ? "Right! " : `Not ${picked?.toLowerCase()}. `}
              </strong>
              Ingredients are listed from most to least, so it&rsquo;s mostly
              maida, sugar and palm oil.
            </p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-card bg-ink px-3 eyebrow text-paper transition-colors hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Again
            </button>
          </div>
        )}
      </div>
    </figure>
  );
}
