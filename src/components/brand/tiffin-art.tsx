import { cn } from "@/lib/cn";

/**
 * A three-tier steel tiffin (dabba), drawn in brand colours.
 * `food` sets the colour of what's peeking out of the open top tier.
 */
export function TiffinArt({
  food = "var(--color-daily)",
  className,
}: {
  food?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 150"
      aria-hidden
      className={cn("h-auto w-full", className)}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {/* open lid, tilted */}
      <g transform="rotate(-14 150 30)">
        <rect
          x="112"
          y="16"
          width="70"
          height="12"
          rx="6"
          fill="#d8d4cc"
          stroke="var(--color-ink)"
          strokeWidth="3"
        />
        <path d="M140 16v-6h14v6" stroke="var(--color-ink)" strokeWidth="3" />
      </g>
      {/* food */}
      <path
        d="M58 62c6-14 18-16 26-8 6-10 22-10 28 0 8-8 22-4 26 8z"
        fill={food}
        stroke="var(--color-ink)"
        strokeWidth="3"
      />
      <circle
        cx="80"
        cy="57"
        r="4"
        fill="var(--color-paper)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      <circle
        cx="118"
        cy="56"
        r="3.5"
        fill="var(--color-mustard)"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
      />
      {/* three tiers */}
      {[60, 86, 112].map((y) => (
        <rect
          key={y}
          x="50"
          y={y}
          width="100"
          height="26"
          rx="7"
          fill="#e9e6e0"
          stroke="var(--color-ink)"
          strokeWidth="3"
        />
      ))}
      <path
        d="M58 73h84M58 99h84M58 125h84"
        stroke="#bdb7ab"
        strokeWidth="2.5"
      />
      {/* side clasps */}
      <path
        d="M50 66c-10 0-10 64 0 64M150 66c10 0 10 64 0 64"
        stroke="var(--color-ink)"
        strokeWidth="3"
      />
    </svg>
  );
}
