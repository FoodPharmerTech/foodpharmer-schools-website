"use client";

import { useSyncExternalStore } from "react";

/**
 * Shown while the Overview loads (the first visit after a quiet spell can
 * take a few seconds): a magnifying glass reads down a food label, with a
 * label-reading tip beside it. It waits a moment before appearing, so quick
 * loads don't flash it. With reduced motion the drawing stays still.
 */

const tips = [
  "Ingredients are listed by weight. Whatever comes first, there’s the most of it.",
  "4 grams of sugar is about one teaspoon.",
  "Invert syrup, liquid glucose and dextrose are all sugars.",
  "“Per serving” can look small. Check how many servings are in the pack.",
  "To compare two packs fairly, use the “per 100 g” column on both.",
];

const TIP_MS = 5000;

// Which tip is showing. Starts on a random one, then moves on, so people who
// log in often don't keep seeing the same line.
let current = -1;
const tipNow = () => {
  if (current < 0) current = Math.floor(Math.random() * tips.length);
  return current;
};
const noTipYet = () => -1;
function onTipChange(notify: () => void) {
  const timer = setInterval(() => {
    current = (tipNow() + 1) % tips.length;
    notify();
  }, TIP_MS);
  return () => {
    clearInterval(timer);
    current = (tipNow() + 1) % tips.length;
  };
}

const rows = [
  ["Energy, kcal", "490"],
  ["Sugars", "32 g"],
  ["Fat", "20 g"],
  ["Protein", "6 g"],
] as const;
const FIRST_ROW = 76;
const ROW_GAP = 30; // keep in step with the "read" keyframes in globals.css

function Rows() {
  return rows.map(([name, value], i) => {
    const y = FIRST_ROW + i * ROW_GAP;
    return (
      <g key={name} className="fill-ink text-[13px]">
        <text x="32" y={y + 4.5}>
          {name}
        </text>
        <text x="166" y={y + 4.5} textAnchor="end" className="font-semibold">
          {value}
        </text>
        {i < rows.length - 1 && (
          <path d={`M32 ${y + 15}H168`} className="stroke-line" />
        )}
      </g>
    );
  });
}

function LabelArt() {
  return (
    <svg viewBox="0 0 224 216" aria-hidden className="w-56 shrink-0 sm:w-64">
      <rect
        x="26"
        y="16"
        width="164"
        height="180"
        rx="4"
        className="fill-mustard"
      />
      <rect
        x="18"
        y="8"
        width="164"
        height="180"
        rx="4"
        className="fill-paper stroke-ink"
        strokeWidth="2"
      />
      <text x="32" y="38" className="fill-ink font-display text-[17px]">
        Nutrition label
      </text>
      <path d="M32 50H168" className="stroke-ink" strokeWidth="4" />
      <Rows />

      {/* The glass moves down; the enlarged copy inside moves up by the same
          amount, so it always shows the row underneath. */}
      <clipPath id="label-lens">
        <circle cx="154" cy={FIRST_ROW} r="28" />
      </clipPath>
      <g className="motion-safe:animate-read">
        <path
          d={`M174 ${FIRST_ROW + 20}l24 24`}
          className="stroke-ink"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <circle cx="154" cy={FIRST_ROW} r="28" className="fill-mustard-wash" />
        <g clipPath="url(#label-lens)">
          <g
            transform={`translate(${154 * -0.6} ${FIRST_ROW * -0.6}) scale(1.6)`}
          >
            <g className="motion-safe:animate-read-inside">
              <Rows />
            </g>
          </g>
        </g>
        <circle
          cx="154"
          cy={FIRST_ROW}
          r="28"
          fill="none"
          className="stroke-ink"
          strokeWidth="4"
        />
      </g>
    </svg>
  );
}

export function LabelLoader() {
  const tip = useSyncExternalStore(onTipChange, tipNow, noTipYet);
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-8 motion-safe:animate-rise motion-safe:[animation-delay:250ms] sm:flex-row sm:gap-12">
      <LabelArt />
      <div className="w-full max-w-sm text-center sm:text-left">
        <p role="status" className="text-ink-soft">
          Getting your overview ready…
        </p>
        {/* Room for the longest tip, so nothing jumps when it changes. */}
        <p className="mt-3 min-h-32 font-display text-2xl leading-snug text-ink">
          {tip >= 0 && (
            <span key={tip} className="block motion-safe:animate-rise">
              {tips[tip]}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
