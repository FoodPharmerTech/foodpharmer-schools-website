import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * The food code taught in class, as shapes:
 *   leaf (green)      = daily foods      → "go"
 *   triangle (amber)  = sometimes foods  → "slow down"
 *   octagon (red)     = avoid foods      → "stop"
 * Colours come from the --color-daily / --color-sometimes / --color-avoid tokens.
 */

type ShapeProps = { className?: string; style?: CSSProperties };

export function LeafShape({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className} style={style}>
      <path
        d="M10 54C8 30 22 10 56 8c1 30-16 48-46 46z"
        fill="var(--color-daily)"
        stroke="var(--color-ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M14 50C24 38 34 28 46 18"
        stroke="var(--color-ink)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function TriangleShape({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className} style={style}>
      <path
        d="M32 7c2 0 3.6 1 4.6 2.8l21 37.4c2 3.6-.6 8-4.6 8H11c-4 0-6.6-4.4-4.6-8l21-37.4C28.4 8 30 7 32 7z"
        fill="var(--color-sometimes)"
        stroke="var(--color-ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 24v12"
        stroke="var(--color-ink)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="32" cy="45" r="2.8" fill="var(--color-ink)" />
    </svg>
  );
}

export function OctagonShape({ className, style }: ShapeProps) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className} style={style}>
      <path
        d="M22 6h20l16 16v20L42 58H22L6 42V22z"
        fill="var(--color-avoid)"
        stroke="var(--color-ink)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M21 32h22"
        stroke="var(--color-paper)"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

type Floating = {
  C: (p: ShapeProps) => React.JSX.Element;
  cls: string;
  rot: number;
  slow: boolean;
  delay: string;
};

const heroShapes: Floating[] = [
  {
    C: LeafShape,
    cls: "hidden lg:block left-[46%] top-[6%] size-16",
    rot: -18,
    slow: false,
    delay: "0s",
  },
  {
    C: TriangleShape,
    cls: "right-[3%] top-[2%] size-10 sm:size-14 lg:top-[5%]",
    rot: 12,
    slow: true,
    delay: "-3s",
  },
  {
    C: OctagonShape,
    cls: "hidden lg:block left-[47%] bottom-[7%] size-14",
    rot: 8,
    slow: false,
    delay: "-6s",
  },
  {
    C: LeafShape,
    cls: "hidden sm:block right-[2%] bottom-[6%] size-12",
    rot: 140,
    slow: true,
    delay: "-9s",
  },
];

const cornerShapes: Floating[] = [
  {
    C: LeafShape,
    cls: "left-[4%] top-[3%] size-10 sm:top-[10%] sm:size-16",
    rot: -18,
    slow: false,
    delay: "0s",
  },
  {
    C: TriangleShape,
    cls: "right-[5%] top-[3%] size-10 sm:top-[8%] sm:size-14",
    rot: 12,
    slow: true,
    delay: "-3s",
  },
  {
    C: OctagonShape,
    cls: "hidden sm:block left-[10%] bottom-[10%] size-14",
    rot: 8,
    slow: false,
    delay: "-6s",
  },
  {
    C: LeafShape,
    cls: "right-[8%] bottom-[8%] size-10 sm:size-12",
    rot: 140,
    slow: true,
    delay: "-9s",
  },
];

/** Slowly drifting food-code shapes for a section background. Static when motion is reduced. */
export function FloatingShapes({
  layout = "hero",
  className,
}: {
  layout?: "hero" | "corners";
  className?: string;
}) {
  // Positions keep clear of text: in the two-column hero they sit in the
  // gutter between columns and at the edges; "corners" is for centred text.
  const shapes = layout === "hero" ? heroShapes : cornerShapes;
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      {shapes.map(({ C, cls, rot, slow, delay }, i) => (
        <C
          key={i}
          className={cn(
            "absolute",
            slow
              ? "motion-safe:animate-float-slow"
              : "motion-safe:animate-float",
            cls,
          )}
          style={
            {
              "--float-rotate": `${rot}deg`,
              transform: `rotate(${rot}deg)`,
              animationDelay: delay,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
