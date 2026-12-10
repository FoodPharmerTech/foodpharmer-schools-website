import Link from "next/link";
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
        "flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
        tone === "ink" ? "text-ink" : "text-paper",
        className,
      )}
    >
      <span className="flex flex-col leading-none">
        <span className="font-logo text-[26px] leading-none font-normal tracking-[0.02em]">
          Food Pharmer
        </span>
        <span
          className={cn(
            "mt-1 eyebrow font-logo! text-[11px]! font-normal!",
            tone === "ink" ? "text-ink-muted" : "text-paper/60",
          )}
        >
          Health in Schools
        </span>
      </span>
    </Link>
  );
}
