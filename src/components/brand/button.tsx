import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "ink" | "mustard" | "paper" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink font-semibold whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink disabled:pointer-events-none disabled:opacity-50";

// Solid variants are "stickers": an offset ink shadow that presses in on click.
const variants: Record<Variant, string> = {
  ink: "bg-ink text-paper shadow-sticker-sm sticker-press hover:bg-ink/90",
  mustard:
    "bg-mustard text-ink shadow-sticker-sm sticker-press hover:bg-mustard-deep",
  paper: "bg-paper text-ink shadow-sticker-sm sticker-press",
  ghost: "border-transparent text-ink underline-offset-4 hover:underline",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-7 text-base sm:h-14",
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
