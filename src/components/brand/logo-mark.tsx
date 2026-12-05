"use client";

import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * Logo mark: a leaf that is also an eye. Food Pharmer teaches children to
 * look closely at food; the leaf is the "daily food" shape from class.
 * The iris follows the pointer (motion-safe only) and the eye blinks when
 * its `group` is hovered. Keep the static shapes in sync with src/app/icon.svg.
 */
export function LogoMark({ className }: { className?: string }) {
  const iris = useRef<SVGGElement>(null);
  const clipId = `fp-eye-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const el = iris.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const svg = el.ownerSVGElement;
        if (!svg) return;
        const r = svg.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const len = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, len / 240);
        el.style.transform = `translate(${(dx / len) * 4.5 * reach}px, ${(dy / len) * 3 * reach}px)`;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <svg
      viewBox="0 0 52 44"
      aria-hidden
      className={cn("shrink-0 overflow-visible", className)}
      fill="none"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M6 24C14 8 36 4 49 14C42 34 18 40 6 24Z" />
        </clipPath>
      </defs>
      {/* stem */}
      <path
        d="M6.5 24C4 25.5 2.5 28.5 2.5 32"
        stroke="var(--color-ink)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* leaf / eye white */}
      <path
        d="M6 24C14 8 36 4 49 14C42 34 18 40 6 24Z"
        fill="var(--color-leaf)"
      />
      {/* leaf veins, visible either side of the iris */}
      <path
        d="M8 24Q28 21 47 14.5M13 23.4l3.5-5.4M13.5 24.2l4.5 4.6M40 17.2l3-5M40.5 17.6l.5 6"
        stroke="var(--color-ink)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity=".6"
      />
      <g
        clipPath={`url(#${clipId})`}
        className="origin-center transition-transform duration-150 [transform-box:fill-box] motion-safe:group-hover:animate-[fp-blink_420ms_ease-in-out]"
      >
        <g ref={iris} className="transition-transform duration-300 ease-out">
          <circle cx="27" cy="21.5" r="9" fill="var(--color-mustard)" />
          <circle
            cx="27"
            cy="21.5"
            r="9"
            stroke="var(--color-ink)"
            strokeWidth="2.5"
          />
          <circle cx="27" cy="21.5" r="4" fill="var(--color-ink)" />
          <circle cx="29.2" cy="19.2" r="1.6" fill="var(--color-paper)" />
        </g>
      </g>
      {/* outline drawn last so the iris sits inside it */}
      <path
        d="M6 24C14 8 36 4 49 14C42 34 18 40 6 24Z"
        stroke="var(--color-ink)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <style>{`@keyframes fp-blink{0%,100%{transform:scaleY(1)}45%,55%{transform:scaleY(.08)}}`}</style>
    </svg>
  );
}
