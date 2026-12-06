import Link from "next/link";
import { LogoMark } from "@/components/brand/logo-mark";
import { cn } from "@/lib/cn";

export function Logo({
  tone = "ink",
  className,
}: {
  tone?: "ink" | "paper";
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Food Pharmer Health in Schools, home"
      className={cn(
        "group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
        tone === "ink" ? "text-ink" : "text-paper",
        className,
      )}
    >
      <LogoMark className="h-8 w-auto" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[20px] font-semibold tracking-tight">
          Food Pharmer
        </span>
        <span
          className={cn(
            "mt-1 eyebrow text-[10px]!",
            tone === "ink" ? "text-ink-muted" : "text-paper/60",
          )}
        >
          Health in Schools
        </span>
      </span>
    </Link>
  );
}
