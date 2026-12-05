"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Container, Heading, Section } from "@/components/brand/layout";
import { packetChecks, sugarItems } from "@/content/landing";
import { cn } from "@/lib/cn";

const DAILY_LIMIT = 6; // teaspoons of added sugar a child should stay under

function SugarCube({ over, delay }: { over: boolean; delay: number }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className="size-12 motion-safe:animate-pop sm:size-14"
      style={{ animationDelay: `${delay}ms` }}
    >
      <path
        d="M24 5 42 14v20L24 43 6 34V14z"
        fill={over ? "var(--color-avoid)" : "var(--color-paper)"}
      />
      <path
        d="M24 23 42 14v20L24 43z"
        fill="var(--color-ink)"
        fillOpacity=".14"
      />
      <path
        d="M24 23 6 14v20l18 9z"
        fill="var(--color-ink)"
        fillOpacity=".05"
      />
      <path
        d="M24 5 42 14v20L24 43 6 34V14zM6 14l18 9 18-9M24 23v20"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <g fill="var(--color-ink)" fillOpacity=".25">
        <circle cx="20" cy="13" r="1" />
        <circle cx="27" cy="11" r="1" />
        <circle cx="25" cy="16" r="1" />
      </g>
    </svg>
  );
}

export function SugarSpoons() {
  const [active, setActive] = useState(0);
  const item = sugarItems[active];
  const spoons = Math.round(item.grams / 4);

  return (
    <Section tone="mustard" aria-labelledby="sugar-title">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Heading id="sugar-title">How much sugar is in it?</Heading>
            <p className="mt-5 max-w-md text-lg">
              Kids count the teaspoons in their favourite snacks. Pick one.
            </p>

            <div
              role="radiogroup"
              aria-label="Snack"
              className="mt-8 flex flex-wrap gap-2.5"
            >
              {sugarItems.map((s, i) => (
                <button
                  key={s.name}
                  type="button"
                  role="radio"
                  aria-checked={i === active}
                  onClick={() => setActive(i)}
                  className={cn(
                    "h-11 rounded-full border-2 border-ink px-4 font-semibold transition-[background-color,box-shadow,transform] duration-150 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink",
                    i === active
                      ? "bg-ink text-paper"
                      : "bg-paper shadow-sticker-sm hover:-translate-y-0.5",
                  )}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-sticker-lg border-[3px] border-ink bg-paper p-6 shadow-sticker-lg sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-[3px] border-ink pb-4">
              <div>
                <p className="text-2xl font-extrabold font-display sm:text-3xl">
                  {item.name}
                </p>
                <p className="text-ink-soft">{item.serving}</p>
              </div>
              <p aria-live="polite" className="text-right">
                <span className="text-5xl font-black font-display tabular-nums sm:text-6xl">
                  {spoons}
                </span>{" "}
                <span className="text-lg font-semibold">
                  {spoons === 1 ? "teaspoon" : "teaspoons"}
                </span>
                <span className="sr-only">
                  {" "}
                  of sugar, about {item.grams} grams
                </span>
              </p>
            </div>

            <div
              key={item.name}
              className="flex min-h-[8.5rem] flex-wrap content-start gap-1 pt-5"
            >
              {spoons === 0 ? (
                <p className="font-hand text-3xl text-daily">
                  No added sugar. Good swap!
                </p>
              ) : (
                Array.from({ length: spoons }, (_, i) => (
                  <SugarCube key={i} over={i >= DAILY_LIMIT} delay={i * 70} />
                ))
              )}
            </div>

            <p className="mt-4 text-ink-soft">
              {spoons > DAILY_LIMIT ? (
                <>
                  <strong className="text-avoid">Red cubes</strong> go over a
                  child&rsquo;s limit for the whole day (about {DAILY_LIMIT}{" "}
                  teaspoons).
                </>
              ) : (
                <>
                  A child&rsquo;s limit for the whole day is about {DAILY_LIMIT}{" "}
                  teaspoons of added sugar.
                </>
              )}{" "}
              Values are approximate and vary by brand.
            </p>
          </div>
        </div>

        {/* Better for You criteria from foodpharmer.health */}
        <div className="mt-14 flex flex-col gap-6 rounded-sticker-lg border-[3px] border-ink bg-ink p-6 text-paper sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-sm">
            <p className="text-2xl font-extrabold text-mustard font-display">
              How we check a packet of biscuits
            </p>
            <p className="mt-2 text-paper/75">
              The same rules Food Pharmer uses for its{" "}
              <a
                href="https://foodpharmer.health"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-paper underline underline-offset-4 hover:text-mustard"
              >
                Better for You
              </a>{" "}
              picks.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:gap-x-8">
            {packetChecks.map((c) => (
              <li key={c} className="flex items-center gap-3 text-lg">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-daily">
                  <Check
                    aria-hidden
                    className="size-4 text-paper"
                    strokeWidth={3}
                  />
                </span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
