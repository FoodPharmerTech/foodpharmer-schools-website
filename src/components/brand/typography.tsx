import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "light" | "dark";

/** Small uppercase label with a yellow dash, e.g. "— AN INTRODUCTION FOR SCHOOLS". */
export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-[13px] font-semibold tracking-[0.12em] uppercase sm:text-sm",
        tone === "dark" ? "text-white/75" : "text-fp-ink-500",
        className,
      )}
    >
      <span
        aria-hidden
        className="h-1 w-6 shrink-0 rounded-full bg-fp-yellow"
      />
      {children}
    </p>
  );
}

/**
 * The signature two-line headline: line 1 in black (white on dark),
 * line 2 in yellow. Yellow on light backgrounds is only used at display size.
 */
export function DisplayHeading({
  line1,
  line2,
  as: Tag = "h2",
  size = "lg",
  tone = "light",
  className,
  id,
}: {
  line1: ReactNode;
  line2?: ReactNode;
  as?: "h1" | "h2" | "h3";
  size?: "xl" | "lg";
  tone?: Tone;
  className?: string;
  id?: string;
}) {
  return (
    <Tag
      id={id}
      className={cn(
        "font-display leading-[0.95] tracking-tight uppercase",
        size === "xl"
          ? "text-[clamp(2.75rem,5.5vw,4.75rem)]"
          : "text-[clamp(2.5rem,6.5vw,4.5rem)]",
        tone === "dark" ? "text-white" : "text-fp-black",
        className,
      )}
    >
      {line1}
      {line2 && (
        <>
          {" "}
          <span className="block text-fp-yellow">{line2}</span>
        </>
      )}
    </Tag>
  );
}

/** Brush-script accent, e.g. "Pilot Programme". Use at most once per section. */
export function Script({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block -rotate-3 font-script leading-none",
        className,
      )}
    >
      {children}
    </span>
  );
}
