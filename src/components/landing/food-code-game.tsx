"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import {
  LeafShape,
  OctagonShape,
  TriangleShape,
} from "@/components/brand/food-shapes";
import { Container, Heading, Section } from "@/components/brand/layout";
import { foodCodeGame, type FoodKind } from "@/content/landing";
import { cn } from "@/lib/cn";

const kinds: {
  kind: FoodKind;
  label: string;
  Shape: typeof LeafShape;
  bg: string;
}[] = [
  { kind: "daily", label: "Daily", Shape: LeafShape, bg: "bg-daily" },
  {
    kind: "sometimes",
    label: "Sometimes",
    Shape: TriangleShape,
    bg: "bg-sometimes",
  },
  { kind: "avoid", label: "Avoid", Shape: OctagonShape, bg: "bg-avoid" },
];

export function FoodCodeGame() {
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
    <Section id="food-code" aria-labelledby="game-title" className="relative">
      <Container className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <Heading id="game-title">Daily, sometimes or avoid?</Heading>
          <p className="mt-5 max-w-md text-lg text-ink-soft">
            This is the food code kids learn in class. Sort eight foods and see
            how you do.
          </p>

          <ol aria-label="Your answers" className="mt-8 flex flex-wrap gap-2">
            {foodCodeGame.map((f, i) => (
              <li
                key={f.food}
                className={cn(
                  "size-4 rounded-full border-2 border-ink transition-colors duration-300",
                  results[i] === true && "bg-daily",
                  results[i] === false && "bg-avoid",
                  results[i] === undefined &&
                    (i === index && !done ? "bg-mustard" : "bg-paper"),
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

        <div className="relative">
          <div className="relative overflow-hidden rounded-sticker-lg border-[3px] border-ink bg-mustard-wash p-6 shadow-sticker-lg sm:p-8">
            {done ? (
              <div className="py-8 text-center" aria-live="polite">
                <p className="text-6xl font-black font-display sm:text-7xl">
                  {score}/{total}
                </p>
                <p className="mx-auto mt-3 max-w-xs text-lg text-ink-soft">
                  {score === total
                    ? "Perfect. You read food like a Label Detective."
                    : score >= total - 2
                      ? "Nearly there. Your students will beat you."
                      : "That's why every child needs this class."}
                </p>
                <button
                  type="button"
                  onClick={restart}
                  className="mt-7 inline-flex h-12 sticker-press items-center gap-2 rounded-full border-2 border-ink bg-paper px-6 font-semibold shadow-sticker-sm focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
                >
                  <RotateCcw aria-hidden className="size-4" />
                  Play again
                </button>
              </div>
            ) : (
              <>
                {/* The plate */}
                <div className="relative mx-auto aspect-square w-full max-w-[17rem]">
                  <svg
                    viewBox="0 0 200 200"
                    aria-hidden
                    className="absolute inset-0 size-full"
                  >
                    <circle
                      cx="100"
                      cy="100"
                      r="94"
                      fill="var(--color-paper)"
                      stroke="var(--color-ink)"
                      strokeWidth="5"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="70"
                      fill="none"
                      stroke="var(--color-ink)"
                      strokeOpacity=".18"
                      strokeWidth="3"
                      strokeDasharray="2 7"
                      strokeLinecap="round"
                    />
                  </svg>
                  <p
                    key={item.food}
                    className="absolute inset-0 flex items-center justify-center px-12 text-center text-2xl leading-tight font-extrabold text-balance font-display motion-safe:animate-pop sm:text-3xl"
                  >
                    {item.food}
                  </p>
                  {picked && (
                    <div
                      className={cn(
                        "absolute -top-2 -right-2 flex rotate-12 items-center gap-1.5 rounded-full border-[3px] border-ink py-1 pr-3.5 pl-1 text-lg font-black text-paper font-display shadow-sticker-sm motion-safe:animate-pop",
                        answer.bg,
                      )}
                    >
                      <answer.Shape className="size-8" />
                      {answer.label}
                    </div>
                  )}
                </div>

                <div
                  aria-live="polite"
                  className="mt-6 min-h-[3.5rem] text-center"
                >
                  {picked ? (
                    <p className="text-lg">
                      <strong className={correct ? "text-daily" : "text-avoid"}>
                        {correct
                          ? "Right. "
                          : `It's ${answer.label.toLowerCase()}. `}
                      </strong>
                      {item.why}
                    </p>
                  ) : (
                    <p className="font-hand text-2xl text-ink-soft">
                      Where does it go?
                    </p>
                  )}
                </div>

                {picked ? (
                  <div className="mt-5 flex min-h-[6.5rem] items-center justify-center">
                    <button
                      type="button"
                      onClick={next}
                      autoFocus
                      className="inline-flex h-12 sticker-press items-center rounded-full border-2 border-ink bg-ink px-7 font-semibold text-paper shadow-sticker-sm focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
                    >
                      {index === total - 1 ? "See my score" : "Next food"}
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 grid min-h-[6.5rem] grid-cols-3 gap-2 sm:gap-3">
                    {kinds.map(({ kind, label, Shape }) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => choose(kind)}
                        className="group flex sticker-press flex-col items-center gap-1.5 rounded-sticker border-2 border-ink bg-paper px-2 py-3 font-semibold shadow-sticker-sm focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
                      >
                        <Shape className="size-10 transition-transform duration-200 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-12" />
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}
