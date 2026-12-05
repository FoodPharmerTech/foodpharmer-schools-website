import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Centred page-width wrapper with mobile gutters. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)}
      {...props}
    />
  );
}

type SectionTone = "cream" | "white" | "dark" | "yellow";

const tones: Record<SectionTone, string> = {
  cream: "bg-fp-cream text-fp-ink-700",
  white: "bg-white text-fp-ink-700",
  dark: "bg-fp-black text-white/80",
  yellow: "bg-fp-yellow text-fp-black",
};

/** Full-width page section with consistent vertical rhythm. */
export function Section({
  tone = "cream",
  className,
  ...props
}: ComponentProps<"section"> & { tone?: SectionTone }) {
  return (
    <section
      className={cn("py-16 sm:py-24 lg:py-28", tones[tone], className)}
      {...props}
    />
  );
}

/** Subtle dot-grid texture used on dark sections (as on the deck cover). */
export function DotGrid({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1.5px,transparent_1.5px)] [background-size:28px_28px]",
        className,
      )}
    />
  );
}
