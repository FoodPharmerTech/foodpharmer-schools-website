import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** White card with a yellow bottom border and a big yellow number (deck page 4). */
export function FeatureCard({
  number,
  title,
  children,
  className,
}: {
  number?: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-b-4 border-fp-line border-b-fp-yellow bg-white p-5 sm:p-6",
        className,
      )}
    >
      {number && (
        <p className="font-display text-3xl leading-none text-fp-yellow-600">
          {number}
        </p>
      )}
      <h3 className="mt-3 text-lg font-bold text-fp-black sm:text-xl">
        {title}
      </h3>
      {children && (
        <p className="mt-1.5 text-[15px] leading-relaxed text-fp-ink-500">
          {children}
        </p>
      )}
    </div>
  );
}

/** Pill-shaped info chip, e.g. "1 hour · 2 periods". */
export function Chip({
  children,
  highlight = false,
  className,
}: {
  children: ReactNode;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-10 items-center rounded-full px-4 text-[15px] font-medium",
        highlight
          ? "bg-fp-yellow text-fp-black"
          : "border border-white/25 text-white",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Row of big numbers with thin dividers, e.g. "7M · 100M · 500+". */
export function StatRow({
  stats,
  className,
}: {
  stats: readonly { value: string; label: string }[];
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-3 divide-x divide-fp-line border-t border-fp-line pt-6",
        className,
      )}
    >
      {stats.map((s) => (
        <div key={s.label} className="px-2 text-center first:pl-0 last:pr-0">
          <dt className="sr-only">{s.label}</dt>
          <dd className="font-display text-[clamp(2rem,5vw,3.25rem)] leading-none text-fp-black">
            {s.value}
          </dd>
          <dd className="mt-2 text-sm leading-snug text-fp-ink-500">
            {s.label}
          </dd>
        </div>
      ))}
    </dl>
  );
}
