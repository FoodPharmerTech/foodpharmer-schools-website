import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type StepState = "done" | "current" | "locked";

const stateLabel: Record<StepState, string> = {
  done: "Done",
  current: "Now",
  locked: "Locked",
};

/**
 * One stop on the school's journey: a marker on a vertical track, then the
 * step's card. The track segment under the marker grows in on page load,
 * one after another (off with reduced motion).
 */
export function JourneyStep({
  n,
  title,
  state,
  art,
  last = false,
  children,
}: {
  n: number;
  title: ReactNode;
  state: StepState;
  art?: ReactNode;
  last?: boolean;
  children: ReactNode;
}) {
  const delay = { animationDelay: `${(n - 1) * 220}ms` } as CSSProperties;
  return (
    <li className="relative grid grid-cols-[2.75rem_1fr] gap-x-3 sm:grid-cols-[3.25rem_1fr] sm:gap-x-5">
      {!last && (
        <span
          aria-hidden
          style={delay}
          className={cn(
            "absolute top-12 bottom-0 left-[1.375rem] w-0.5 origin-top -translate-x-1/2 motion-safe:animate-grow sm:left-[1.625rem]",
            state === "done"
              ? "bg-leaf"
              : "bg-[repeating-linear-gradient(to_bottom,var(--color-line)_0_6px,transparent_6px_12px)]",
          )}
        />
      )}
      <Marker n={n} state={state} style={delay} />
      <div
        className={cn(
          "mb-5 grid items-start gap-6 rounded-card border bg-paper p-5 sm:grid-cols-[1fr_auto] sm:p-6",
          state === "current"
            ? "border-ink shadow-[4px_4px_0_var(--color-mustard)]"
            : "border-line",
          state === "locked" && "bg-paper/70",
        )}
      >
        <div className="grid gap-4">
          <p className="sr-only">
            Step {n}, {stateLabel[state]}
          </p>
          <h3
            className={cn(
              "font-display text-[1.45rem] leading-tight font-medium text-balance",
              state === "locked" ? "text-ink-soft" : "text-ink",
            )}
          >
            {title}
          </h3>
          <div className="grid gap-3 text-[15px] leading-relaxed text-ink-soft">
            {children}
          </div>
        </div>
        {art && <div className="hidden w-20 sm:block">{art}</div>}
      </div>
    </li>
  );
}

function Marker({
  n,
  state,
  style,
}: {
  n: number;
  state: StepState;
  style: CSSProperties;
}) {
  return (
    <span
      aria-hidden
      className="relative z-10 mt-1 grid size-11 place-items-center sm:size-[3.25rem]"
    >
      {state === "current" && (
        <span
          style={style}
          className="absolute inset-0 rounded-full bg-mustard motion-safe:animate-ring"
        />
      )}
      <svg viewBox="0 0 44 44" className="relative size-full">
        <circle
          cx="22"
          cy="22"
          r="20"
          className={cn(
            state === "done" && "fill-leaf",
            state === "current" && "fill-mustard stroke-ink",
            state === "locked" && "fill-paper stroke-line",
          )}
          strokeWidth="2"
        />
        {state === "done" ? (
          <path
            d="M14 22.5l5.5 5.5L30.5 17"
            fill="none"
            className="stroke-paper motion-safe:animate-draw"
            pathLength={1}
            style={{ ...style, strokeDasharray: 1 }}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : state === "locked" ? (
          <g fill="none" className="stroke-ink-muted" strokeWidth="2.2">
            <path
              d="M17.5 20v-2.5a4.5 4.5 0 0 1 9 0V20"
              strokeLinecap="round"
            />
            <rect x="15" y="20" width="14" height="10.5" rx="2" />
          </g>
        ) : (
          <text
            x="22"
            y="23"
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-ink font-sans text-[17px] font-bold"
          >
            {n}
          </text>
        )}
      </svg>
    </span>
  );
}

/** The thin bar under the greeting: how far along the school is. */
export function JourneyProgress({
  states,
  next,
}: {
  states: StepState[];
  next: string;
}) {
  const done = states.filter((s) => s === "done").length;
  return (
    <div className="grid gap-2.5">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={states.length}
        aria-valuenow={done}
        aria-label={`${done} of ${states.length} steps done`}
        className="flex gap-1.5"
      >
        {states.map((s, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              s === "done"
                ? "bg-leaf"
                : s === "current"
                  ? "bg-[linear-gradient(90deg,var(--color-mustard)_50%,var(--color-line)_50%)]"
                  : "bg-line",
            )}
          />
        ))}
      </div>
      <p className="text-sm text-ink-soft">
        <span className="font-semibold text-ink">
          {done} of {states.length} done.
        </span>{" "}
        {next}
      </p>
    </div>
  );
}
