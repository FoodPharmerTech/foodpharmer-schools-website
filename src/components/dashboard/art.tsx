import { cn } from "@/lib/cn";

/**
 * Small line-and-fill drawings for the school dashboard. Decorative only
 * (aria-hidden). Colours come from the brand tokens through fill-/stroke-
 * utilities, so they follow a re-theme.
 */

const tones = {
  mustard: { back: "fill-mustard-deep", front: "fill-mustard" },
  leaf: { back: "fill-leaf-ink", front: "fill-leaf" },
  turmeric: {
    back: "fill-[color-mix(in_srgb,var(--color-turmeric)_80%,black)]",
    front: "fill-turmeric",
  },
  muted: { back: "fill-line", front: "fill-cream" },
} as const;
export type Tone = keyof typeof tones;

/**
 * A folder with papers inside. The front flap tips forward when `open`, or
 * on hover/focus of a parent with the `group` class.
 */
export function FolderArt({
  tone,
  open = false,
  locked = false,
  className,
}: {
  tone: Tone;
  open?: boolean;
  locked?: boolean;
  className?: string;
}) {
  const t = tones[locked ? "muted" : tone];
  return (
    <svg
      viewBox="0 0 120 96"
      aria-hidden
      className={cn("overflow-visible", className)}
    >
      <path
        d="M4 16a6 6 0 0 1 6-6h28a6 6 0 0 1 4.2 1.8L48 18h62a6 6 0 0 1 6 6v60a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6Z"
        className={cn(t.back, locked && "stroke-line")}
      />
      {!locked && (
        <g
          className={cn(
            "transition-transform duration-500 ease-out motion-reduce:transition-none",
            open
              ? "-translate-y-2"
              : "group-hover:-translate-y-1 group-focus-visible:-translate-y-1",
          )}
        >
          <rect
            x="16"
            y="22"
            width="80"
            height="50"
            rx="3"
            className="fill-paper"
            transform="rotate(-4 56 47)"
          />
          <rect
            x="24"
            y="20"
            width="80"
            height="50"
            rx="3"
            className="fill-paper stroke-line"
          />
          <path
            d="M33 31h46M33 39h58M33 47h38"
            className="stroke-ink/25"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}
      <path
        d="M4 36a6 6 0 0 1 6-6h100a6 6 0 0 1 6 6v48a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6Z"
        className={cn(
          t.front,
          locked && "stroke-line",
          "origin-bottom transition-transform duration-500 ease-out [transform-box:fill-box] motion-reduce:transition-none",
          open
            ? "[transform:skewX(-9deg)_scaleY(0.82)]"
            : "group-hover:[transform:skewX(-5deg)_scaleY(0.93)] group-focus-visible:[transform:skewX(-5deg)_scaleY(0.93)]",
        )}
      />
      {locked && <Padlock x={52} y={48} />}
    </svg>
  );
}

function Padlock({ x, y }: { x: number; y: number }) {
  return (
    <g
      transform={`translate(${x} ${y})`}
      className="stroke-ink-muted"
      fill="none"
      strokeWidth="2.5"
    >
      <path d="M4 10V7a6 6 0 0 1 12 0v3" strokeLinecap="round" />
      <rect
        x="1"
        y="10"
        width="18"
        height="14"
        rx="2.5"
        className="fill-paper"
      />
      <circle
        cx="10"
        cy="17"
        r="1.6"
        className="fill-ink-muted"
        stroke="none"
      />
    </g>
  );
}

/** Desk calendar with a day ringed: booking. */
export function CalendarArt({
  className,
  done,
}: {
  className?: string;
  done?: boolean;
}) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden className={className}>
      <rect
        x="10"
        y="16"
        width="76"
        height="70"
        rx="7"
        className="fill-paper stroke-ink"
        strokeWidth="2.5"
      />
      <path
        d="M10 23a7 7 0 0 1 7-7h62a7 7 0 0 1 7 7v11H10Z"
        className="fill-mustard stroke-ink"
        strokeWidth="2.5"
      />
      <path
        d="M30 9v14M66 9v14"
        className="stroke-ink"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <rect
            key={`${r}${c}`}
            x={20 + c * 12}
            y={42 + r * 10}
            width="6"
            height="5"
            rx="1.2"
            className="fill-ink/15"
          />
        )),
      )}
      <circle
        cx="59"
        cy="54.5"
        r="8"
        fill="none"
        className={done ? "stroke-leaf" : "stroke-chilli"}
        strokeWidth="2.5"
      />
    </svg>
  );
}

/** Certificate with a rosette: the students' certificates. */
export function CertificateArt({
  className,
  locked,
}: {
  className?: string;
  locked?: boolean;
}) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden className={className}>
      <rect
        x="8"
        y="18"
        width="80"
        height="56"
        rx="5"
        className={cn(locked ? "fill-cream" : "fill-paper", "stroke-ink")}
        strokeWidth="2.5"
      />
      {locked ? (
        <Padlock x={38} y={33} />
      ) : (
        <>
          <path
            d="M19 32h34M19 42h44M19 52h26"
            className="stroke-ink/25"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path d="M60 66v20l8-5 8 5V66Z" className="fill-ink" />
          <circle
            cx="68"
            cy="60"
            r="12"
            className="fill-mustard stroke-ink"
            strokeWidth="2.5"
          />
        </>
      )}
    </svg>
  );
}

/** Projector screen with a play mark: the class video. */
export function ScreenArt({
  className,
  locked,
  live,
}: {
  className?: string;
  locked?: boolean;
  live?: boolean;
}) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden className={className}>
      <path
        d="M48 8v8"
        className="stroke-ink"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect
        x="8"
        y="16"
        width="80"
        height="54"
        rx="5"
        className={cn(locked ? "fill-cream" : "fill-ink", "stroke-ink")}
        strokeWidth="2.5"
      />
      <path
        d="M40 80l8-10 8 10"
        fill="none"
        className="stroke-ink"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {locked ? (
        <Padlock x={38} y={30} />
      ) : (
        <>
          <circle
            cx="48"
            cy="43"
            r="14"
            className={cn("fill-mustard", live && "motion-safe:animate-pulse")}
          />
          <path d="M44 36.5v13l11-6.5Z" className="fill-ink" />
        </>
      )}
    </svg>
  );
}
