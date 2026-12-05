import type { ComponentProps, ReactNode } from "react";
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

type SectionTone = "paper" | "wash" | "mustard" | "ink";

const tones: Record<SectionTone, string> = {
  paper: "bg-paper text-ink",
  wash: "bg-mustard-wash text-ink",
  mustard: "bg-mustard paper-grain text-ink",
  ink: "bg-ink text-paper",
};

/** Full-width page section with consistent vertical rhythm. */
export function Section({
  tone = "paper",
  className,
  ...props
}: ComponentProps<"section"> & { tone?: SectionTone }) {
  return (
    <section
      className={cn(
        "scroll-mt-20 py-16 sm:py-24 lg:py-28",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** Section heading: wide Archivo, sentence case. */
export function Heading({
  as: Tag = "h2",
  className,
  id,
  children,
}: {
  as?: "h1" | "h2" | "h3";
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <Tag
      id={id}
      className={cn(
        "text-[clamp(2rem,4.6vw,3.5rem)] leading-[1.02] font-extrabold tracking-[-0.02em] text-balance font-display",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Handwritten "teacher's marker" note. */
export function HandNote({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-block font-hand text-xl leading-tight", className)}
    >
      {children}
    </span>
  );
}
