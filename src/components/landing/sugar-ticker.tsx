import { sugarNames } from "@/content/landing";

/**
 * A moving strip of the names sugar hides behind on ingredient lists.
 * Pauses on hover; with reduced motion it becomes a static wrapped list.
 */
export function SugarTicker() {
  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center motion-reduce:flex-wrap motion-reduce:justify-center"
    >
      {sugarNames.map((name) => (
        <li key={name} className="flex items-center">
          <span className="px-5 text-xl font-bold whitespace-nowrap text-paper font-display sm:text-2xl">
            {name}
          </span>
          <svg viewBox="0 0 16 16" aria-hidden className="size-3.5">
            <rect
              x="3"
              y="3"
              width="10"
              height="10"
              rx="2"
              fill="var(--color-mustard)"
              transform="rotate(15 8 8)"
            />
          </svg>
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Other names for sugar"
      className="group relative overflow-hidden border-b-[3px] border-ink bg-ink py-4"
    >
      <p className="sr-only">
        Sugar hides behind many names on ingredient lists, including:
      </p>
      <div className="flex w-max group-hover:[animation-play-state:paused] motion-safe:animate-marquee motion-reduce:w-full">
        {row(false)}
        <span className="contents motion-reduce:hidden">{row(true)}</span>
      </div>
      <p className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 -rotate-3 rounded-full border-2 border-ink bg-mustard px-3 py-1 font-hand text-lg text-ink shadow-sticker-sm md:block">
        all of these are sugar
      </p>
    </section>
  );
}
