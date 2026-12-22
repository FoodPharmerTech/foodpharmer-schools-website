import Link from "next/link";
import type { ReactNode } from "react";
import { statusLabel } from "@/content/registration";
import { cn } from "@/lib/cn";

/** Small building blocks shared by the admin pages. */

export function PageTitle({
  title,
  children,
  actions,
}: {
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[clamp(1.7rem,4vw,2.2rem)] leading-tight font-medium">
          {title}
        </h1>
        {children && <p className="mt-2 text-ink-soft">{children}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-card border border-line bg-paper p-5 sm:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 eyebrow text-ink-muted">{children}</h2>;
}

const statusTone: Record<string, string> = {
  registered: "bg-mustard-wash text-mustard-ink",
  contacted: "bg-cream text-ink-soft",
  confirmed: "bg-leaf/10 text-leaf-ink",
  trained: "bg-leaf/10 text-leaf-ink",
  "class-done": "bg-leaf text-paper",
  "not-going-ahead": "bg-chilli/10 text-chilli",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        statusTone[status] ?? "bg-cream text-ink-soft",
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

export function Tag({
  tone = "muted",
  children,
}: {
  tone?: "muted" | "warn" | "off";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        tone === "muted" && "bg-cream text-ink-soft",
        tone === "warn" && "bg-mustard-wash text-mustard-ink",
        tone === "off" && "bg-chilli/10 text-chilli",
      )}
    >
      {children}
    </span>
  );
}

/** GET form for search and filters, so results have a shareable address. */
export function SearchBar({
  action,
  q,
  placeholder,
  children,
}: {
  action: string;
  q: string;
  placeholder: string;
  children?: ReactNode;
}) {
  return (
    <form
      action={action}
      method="get"
      role="search"
      className="mb-5 flex flex-wrap gap-3"
    >
      <label htmlFor="admin-q" className="sr-only">
        Search
      </label>
      <input
        id="admin-q"
        name="q"
        type="search"
        defaultValue={q}
        placeholder={placeholder}
        className="h-11 min-w-0 flex-[1_1_16rem] rounded-card border border-ink/20 bg-paper px-4 text-base placeholder:text-ink-muted/70 focus:border-ink focus:ring-3 focus:ring-mustard/50 focus:outline-none"
      />
      {children}
      <button
        type="submit"
        className="h-11 rounded-card bg-ink px-5 text-[15px] font-semibold text-paper hover:bg-ink/85"
      >
        Search
      </button>
    </form>
  );
}

export function FilterSelect({
  name,
  label,
  value,
  options,
}: {
  name: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
}) {
  return (
    <>
      <label htmlFor={`admin-${name}`} className="sr-only">
        {label}
      </label>
      <select
        id={`admin-${name}`}
        name={name}
        defaultValue={value}
        className="h-11 min-w-0 flex-[0_1_14rem] rounded-card border border-ink/20 bg-paper px-3 text-[15px] focus:border-ink focus:ring-3 focus:ring-mustard/50 focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </>
  );
}

export function DownloadLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="inline-flex h-11 items-center gap-2 rounded-card border border-ink/25 px-4 text-[15px] font-semibold hover:border-ink"
    >
      {children}
    </a>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-card border border-dashed border-ink/20 px-5 py-8 text-center text-ink-muted">
      {children}
    </p>
  );
}

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
    >
      {children}
    </Link>
  );
}
