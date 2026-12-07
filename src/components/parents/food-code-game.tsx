"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { foodCodeGame, type FoodKind } from "@/content/landing";
import { cn } from "@/lib/cn";

const kinds: { kind: FoodKind; label: string; dot: string; text: string }[] = [
  { kind: "daily", label: "Daily", dot: "bg-daily", text: "text-daily" },
  {
    kind: "sometimes",
    label: "Sometimes",
    dot: "bg-sometimes",
    text: "text-sometimes",
  },
  { kind: "avoid", label: "Avoid", dot: "bg-avoid", text: "text-avoid" },
];

/** "Try a lesson": sort eight foods into the class's daily / sometimes / avoid code. */
export function FoodCodeGame({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<FoodKind | null>(null);
  const [results, setResults] = useState<boolean[]>([]);

  const total = foodCodeGame.length;
  const done = results.length === total && picked === null;
  const item = foodCodeGame[Math.min(index, total - 1)];
  const correct = picked !== null && picked === item.answer;
  const answer = kinds.find((k) => k.kind === item.answer)!;
  const score = results.filter(Boolean).length;

  function choose(kind: FoodKind) {
    if (picked) return;
    setPicked(kind);
    setResults((r) => [...r, kind === item.answer]);
  }

  function next() {
    setPicked(null);
    setIndex((i) => i + 1);
  }

  function restart() {
    setPicked(null);
    setIndex(0);
    setResults([]);
  }

  return (
    <div className={cn("border border-line bg-paper", className)}>
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 sm:px-6">
        <p className="eyebrow">Try a lesson · The food code</p>
        <ol aria-label="Your answers" className="flex gap-1.5">
          {foodCodeGame.map((f, i) => (
            <li
              key={f.food}
              className={cn(
                "h-1.5 w-4 transition-colors duration-300",
                results[i] === true && "bg-daily",
                results[i] === false && "bg-avoid",
                results[i] === undefined &&
                  (i === index && !done ? "bg-ink" : "bg-line"),
              )}
            >
              <span className="sr-only">
                {f.food}:{" "}
                {results[i] === undefined
                  ? "not answered"
                  : results[i]
                    ? "right"
                    : "wrong"}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="px-5 py-8 sm:px-8 sm:py-10">
        {done ? (
          <div className="py-6 text-center" aria-live="polite">
            <p className="font-display text-7xl">
              {score}
              <span className="text-ink-muted">/{total}</span>
            </p>
            <p className="mx-auto mt-4 max-w-xs text-lg text-ink-soft">
              {score === total
                ? "Perfect. You read food like a Label Detective."
                : score >= total - 2
                  ? "Nearly there. Your students will beat you."
                  : "That's why every child needs this class."}
            </p>
            <button
              type="button"
              onClick={restart}
              className="mt-7 inline-flex h-11 items-center gap-2 rounded-card border border-ink/25 px-5 font-semibold hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <RotateCcw aria-hidden className="size-4" />
              Play again
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow text-ink-muted">
              Food {index + 1} of {total}
            </p>
            <p
              key={item.food}
              className="mt-3 font-display text-[clamp(2rem,4vw,2.75rem)] leading-tight motion-safe:animate-rise"
            >
              {item.food}
            </p>

            <div aria-live="polite" className="mt-3 min-h-[3.5rem]">
              {picked ? (
                <p className="text-[17px] leading-relaxed">
                  <strong className={correct ? "text-daily" : "text-avoid"}>
                    {correct
                      ? "Right. "
                      : `It's ${answer.label.toLowerCase()}. `}
                  </strong>
                  {item.why}
                </p>
              ) : (
                <p className="text-[17px] text-ink-muted">
                  Daily, sometimes or avoid?
                </p>
              )}
            </div>

            {picked ? (
              <button
                type="button"
                onClick={next}
                autoFocus
                className="mt-6 inline-flex h-12 items-center rounded-card bg-ink px-6 font-semibold text-paper hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {index === total - 1 ? "See my score" : "Next food →"}
              </button>
            ) : (
              <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
                {kinds.map(({ kind, label, dot }) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => choose(kind)}
                    className="flex h-12 items-center justify-center gap-2 rounded-card border border-ink/20 text-[15px] font-semibold transition-colors hover:border-ink hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                  >
                    <span
                      aria-hidden
                      className={cn("size-2.5 rounded-full", dot)}
                    />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
