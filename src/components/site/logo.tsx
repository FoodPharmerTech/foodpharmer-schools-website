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
        "group flex items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
        className,
      )}
    >
      <LogoMark className="h-9 w-auto" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[19px] font-extrabold tracking-tight font-display",
            tone === "ink" ? "text-ink" : "text-paper",
          )}
        >
          Food Pharmer
        </span>
        <span
          className={cn(
            "mt-1 text-[13px] font-medium",
            tone === "ink" ? "text-ink-soft" : "text-paper/70",
          )}
        >
          Health in Schools
        </span>
      </span>
    </Link>
  );
}
