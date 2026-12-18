import { sampleLabel } from "@/content/landing";
import { cn } from "@/lib/cn";

/**
 * Phone-only, still version of the hero label: a small card tucked over the
 * corner of the photo, with the first three ingredients marked.
 */
export function MiniLabel({ className }: { className?: string }) {
  const rows = sampleLabel.nutrition.slice(0, 2);
  const [, second, third, fourth] = sampleLabel.ingredients;
  return (
    <figure
      aria-label="Sample food label: mostly maida, sugar and palm oil"
      className={cn(
        "border-2 border-ink bg-paper p-2.5 shadow-[0_12px_30px_-12px_rgb(17_17_16/0.45)]",
        className,
      )}
    >
      <p className="text-[11px] leading-tight font-extrabold">
        Nutrition Information
      </p>
      <dl className="mt-1 border-t-4 border-ink text-[10px] leading-snug">
        {rows.map((row) => (
          <div
            key={row.name}
            className="flex justify-between border-b border-ink/30 py-0.5"
          >
            <dt>{row.name}</dt>
            <dd className="tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-1.5 text-[10px] leading-snug">
        <strong>Ingredients: </strong>
        <span className="font-bold text-avoid underline decoration-2 underline-offset-2">
          Maida
        </span>
        ,{" "}
        <span className="font-bold text-avoid underline decoration-2 underline-offset-2">
          {second.text}
        </span>
        ,{" "}
        <span className="font-bold text-avoid underline decoration-2 underline-offset-2">
          {third.text}
        </span>
        , {fourth.text}…
      </p>
    </figure>
  );
}
