import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "mustard" | "ink" | "outline" | "outline-light" | "link";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-card font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-current disabled:pointer-events-none disabled:opacity-50";

// Use at most one mustard button per screen (DESIGN.md).
const variants: Record<Variant, string> = {
  mustard: "bg-mustard text-ink hover:bg-mustard-deep",
  ink: "bg-ink text-paper hover:bg-ink/85",
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink/[0.03]",
  "outline-light":
    "border border-paper/30 text-paper hover:border-paper hover:bg-paper/5",
  link: "px-0! text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-7 text-base",
};

type StyleProps = { variant?: Variant; size?: Size; className?: string };

export function buttonStyles({
  variant = "ink",
  size = "md",
  className,
}: StyleProps = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

/** A link that looks like a button. */
export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...props} />
  );
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
}
