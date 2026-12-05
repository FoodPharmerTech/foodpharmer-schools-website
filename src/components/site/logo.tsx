import Link from "next/link";
import { cn } from "@/lib/cn";

// Text wordmark until Food Pharmer's logo files arrive (PRD Q7).
export function Logo({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Food Pharmer Health in Schools, home"
      className={cn(
        "flex flex-col font-display leading-[0.9] uppercase",
        className,
      )}
    >
      <span
        className={cn(
          "text-[22px] tracking-tight",
          tone === "dark" ? "text-white" : "text-fp-black",
        )}
      >
        Food Pharmer
      </span>
      <span
        className={cn(
          "text-[11px] tracking-[0.18em]",
          tone === "dark" ? "text-fp-yellow" : "text-fp-yellow-ink",
        )}
      >
        Health in Schools
      </span>
    </Link>
  );
}
