import { cn } from "@/lib/cn";

const rows = [
  ["Page", "0 g"],
  ["Broken link", "100 g"],
  ["Added sugar", "0 g"],
];

/** The site's food label, for a page that isn't there. Decoration only. */
export function MissingLabel({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "border-2 border-ink bg-paper p-4 shadow-[0_24px_60px_-20px_rgb(17_17_16/0.35)] select-none",
        className,
      )}
    >
      <p className="text-lg leading-tight font-extrabold">
        Nutrition Information
      </p>
      <p className="text-[13px] text-ink-soft">Per 1 wrong address</p>
      <dl className="mt-2 border-t-8 border-ink text-[15px]">
        {rows.map(([name, value], i) => (
          <div
            key={name}
            className={cn(
              "flex justify-between border-b border-ink/40 px-1 py-1.5",
              i === 1 && "bg-mustard-wash font-bold",
            )}
          >
            <dt>{name}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
