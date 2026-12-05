import { cn } from "@/lib/cn";

/**
 * Logo mark: a magnifying glass reading a food label. The red middle row is
 * the "hidden sugar" a Label Detective spots. On hover (when the mark sits
 * inside a `group`), the label rows re-draw as if being read.
 * Keep in sync with src/app/icon.svg.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      className={cn("shrink-0", className)}
      fill="none"
    >
      <rect width="48" height="48" rx="13" fill="var(--color-mustard)" />
      <circle
        cx="21"
        cy="21"
        r="11.5"
        fill="var(--color-paper)"
        stroke="var(--color-ink)"
        strokeWidth="4"
      />
      <g
        strokeLinecap="round"
        strokeWidth="3"
        className="[&>path]:[stroke-dasharray:1] [&>path]:[stroke-dashoffset:0] motion-safe:group-hover:[&>path]:animate-[logo-read_700ms_ease-out_both]"
      >
        <path d="M15.5 16.5h11" pathLength={1} stroke="var(--color-ink)" />
        <path
          d="M15.5 21h7"
          pathLength={1}
          stroke="var(--color-chilli)"
          style={{ animationDelay: "90ms" }}
        />
        <path
          d="M15.5 25.5h9"
          pathLength={1}
          stroke="var(--color-ink)"
          style={{ animationDelay: "180ms" }}
        />
      </g>
      <path
        d="M30 30l7.5 7.5"
        stroke="var(--color-ink)"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <style>{`@keyframes logo-read{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`}</style>
    </svg>
  );
}
