/**
 * Line drawing for the empty column beside the FAQ on wide screens:
 * a snack packet whose back label is being read through a magnifying glass.
 * As the lens passes, the sugar row lights up and a pen circles a hidden
 * sugar in the ingredients, the same skill the class teaches.
 * Pure SVG + CSS, decorative only, and still when motion is reduced.
 */
export function FaqIllustration({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <svg
        viewBox="0 0 320 380"
        fill="none"
        aria-hidden
        className="fp-faq-art w-full text-ink"
      >
        {/* Packet with a crimped top and bottom */}
        <path
          d="M56 44 L66 30 L76 44 L86 30 L96 44 L106 30 L116 44 L126 30 L136 44 L146 30 L156 44 L166 30 L176 44 L186 30 L196 44 L206 30 L216 44 L226 30 L236 44 L246 30 L256 44 L264 36"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect
          x="56"
          y="44"
          width="208"
          height="300"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path d="M56 332 H264" stroke="currentColor" strokeOpacity=".25" />

        {/* Front-of-pack claims */}
        <rect x="80" y="66" width="110" height="10" fill="currentColor" />
        <rect
          x="80"
          y="84"
          width="70"
          height="5"
          fill="currentColor"
          fillOpacity=".25"
        />
        <g className="fp-faq-badge">
          <circle
            cx="228"
            cy="80"
            r="18"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M219 80 l6 6 l11 -12"
            stroke="var(--color-daily)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Nutrition panel */}
        <rect
          x="80"
          y="118"
          width="160"
          height="122"
          fill="var(--color-paper)"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <rect x="90" y="128" width="92" height="7" fill="currentColor" />
        <path d="M90 144 H230" stroke="currentColor" strokeWidth="5" />
        <rect
          className="fp-faq-sugar"
          x="86"
          y="174"
          width="148"
          height="18"
          fill="var(--color-mustard)"
        />
        {[160, 183, 206, 224].map((y, i) => (
          <g key={y}>
            <rect
              x="92"
              y={y - 3}
              width={[46, 58, 40, 52][i]}
              height="5"
              fill="currentColor"
              fillOpacity=".55"
            />
            <rect
              x="206"
              y={y - 3}
              width="22"
              height="5"
              fill="currentColor"
              fillOpacity=".55"
            />
            {i < 3 && (
              <path
                d={`M90 ${y + 9} H230`}
                stroke="currentColor"
                strokeOpacity=".2"
              />
            )}
          </g>
        ))}

        {/* Ingredients, with one "hidden sugar" circled */}
        <path d="M80 256 H240" stroke="currentColor" strokeWidth="3" />
        {[
          [80, 270, 38],
          [124, 270, 56],
          [186, 270, 54],
          [80, 286, 30],
          [116, 286, 62],
          [184, 286, 40],
          [80, 302, 50],
          [136, 302, 44],
        ].map(([x, y, w]) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y - 2.5}
            width={w}
            height="5"
            fill="currentColor"
            fillOpacity=".3"
          />
        ))}
        <path
          className="fp-faq-circle"
          d="M118 289 C112 280 140 277 168 278 S186 286 178 293 S128 297 116 291 C112 288 118 281 132 280"
          stroke="var(--color-avoid)"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength={1}
        />

        {/* Magnifying glass */}
        <g className="fp-faq-lens">
          <circle
            cx="0"
            cy="0"
            r="30"
            fill="var(--color-paper)"
            fillOpacity=".35"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <path
            d="M21 21 L46 46"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>

        <style>{`
          .fp-faq-lens { transform: translate(150px, 200px); }
          .fp-faq-circle { stroke-dasharray: 1; stroke-dashoffset: 0; }
          @media (prefers-reduced-motion: no-preference) {
            .fp-faq-lens { animation: fp-faq-lens 9s ease-in-out infinite; }
            .fp-faq-sugar { animation: fp-faq-sugar 9s ease-in-out infinite; }
            .fp-faq-circle { animation: fp-faq-circle 9s ease-in-out infinite; }
            .fp-faq-badge { transform-origin: 228px 80px; animation: fp-faq-badge 9s ease-in-out infinite; }
          }
          @keyframes fp-faq-lens {
            0%, 100% { transform: translate(226px, 82px); }
            22%      { transform: translate(120px, 164px); }
            40%      { transform: translate(196px, 184px); }
            62%      { transform: translate(148px, 286px); }
            80%      { transform: translate(148px, 286px); }
          }
          @keyframes fp-faq-sugar {
            0%, 30%   { opacity: 0; }
            40%, 88%  { opacity: 1; }
            100%      { opacity: 0; }
          }
          @keyframes fp-faq-circle {
            0%, 60%   { stroke-dashoffset: 1; }
            74%, 92%  { stroke-dashoffset: 0; }
            100%      { stroke-dashoffset: 1; }
          }
          @keyframes fp-faq-badge {
            0%, 8%, 100% { opacity: 1; }
            16%, 90%     { opacity: .25; }
          }
        `}</style>
      </svg>
      <figcaption className="mt-4 eyebrow text-ink-muted">
        Every answer starts with the back of the packet.
      </figcaption>
    </figure>
  );
}
