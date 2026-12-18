"use client";

import { useEffect, useRef } from "react";
import { Container } from "@/components/brand/layout";
import { stats } from "@/content/landing";

/**
 * Counts a number up once, when it scrolls into view. Writes to the DOM
 * directly, so the server-rendered final number shows without JavaScript.
 */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || to === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.textContent = "0";
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / 1200);
          el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3))));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to]);

  return (
    <span ref={ref} className="tabular-nums">
      {to}
    </span>
  );
}

export function StatsStrip() {
  return (
    <section aria-label="Food Pharmer in numbers" className="bg-cream">
      <Container>
        {/* 1px gaps over a line-coloured background draw the rules. */}
        {/* Phones and tablets: one compact row of four. */}
        <ul className="grid grid-cols-4 gap-px bg-line">
          {stats.map((s) => (
            <li
              key={s.label}
              className="bg-cream px-1.5 py-6 text-center sm:py-8 lg:py-12 lg:pr-4 lg:pl-0 lg:text-left lg:[&:not(:first-child)]:pl-10"
            >
              <p className="font-display text-[1.75rem] leading-none font-medium sm:text-4xl lg:text-[clamp(2.6rem,5vw,4rem)]">
                {s.prefix}
                <CountUp to={s.value} />
                {s.suffix}
              </p>
              <p className="mt-2 eyebrow text-[9px]! leading-tight tracking-[0.06em]! text-ink-muted sm:text-[11px]! lg:mt-3 lg:text-xs! lg:tracking-[0.14em]!">
                {s.label}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
