import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Centred page-width wrapper with mobile gutters. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", className)}
      {...props}
    />
  );
}

type SectionTone = "paper" | "cream" | "ink";

const tones: Record<SectionTone, string> = {
  paper: "bg-paper text-ink",
  cream: "bg-cream text-ink",
  ink: "bg-ink text-paper",
};

/** Full-width page section with one vertical rhythm for the whole site. */
export function Section({
  tone = "paper",
  className,
  ...props
}: ComponentProps<"section"> & { tone?: SectionTone }) {
  return (
    <section
      className={cn(
        "scroll-mt-16 py-20 sm:py-28 lg:py-32",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

/** Mono label with a number, like a report chapter: "01 · The class". */
export function Eyebrow({
  number,
  children,
  className,
}: {
  number?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("flex items-center gap-3 eyebrow", className)}>
      {number && <span className="text-mustard-ink">{number}</span>}
      {number && (
        <span aria-hidden className="h-px w-8 bg-current opacity-30" />
      )}
      <span>{children}</span>
    </p>
  );
}

/** Section heading: serif, sentence case. */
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
        "font-display text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[1.05] font-medium tracking-[-0.015em] text-balance",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Section opener: eyebrow, heading and an optional intro, left-aligned. */
export function SectionIntro({
  number,
  label,
  title,
  titleId,
  children,
  className,
}: {
  number?: string;
  label: string;
  title: ReactNode;
  titleId: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <Eyebrow number={number}>{label}</Eyebrow>
      <Heading id={titleId} className="mt-5">
        {title}
      </Heading>
      {children && (
        <p className="mt-5 max-w-2xl text-lg leading-relaxed opacity-80">
          {children}
        </p>
      )}
    </div>
  );
}
