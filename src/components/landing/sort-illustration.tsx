/**
 * Line drawing for the class section on wide screens: foods drop in one at
 * a time and are sorted into "Regularly" or "In limit", the food code students
 * learn in class. Pure SVG + CSS, decorative only. With reduced motion it
 * shows the finished sort, still.
 */

const CYCLE = 12; // seconds for all four foods

type Food = {
  id: string;
  label: string;
  to: "regular" | "limited";
  /** Resting spot inside its tray (also the reduced-motion layout). */
  rest: [number, number];
  art: React.ReactNode;
};

const ink = "currentColor";

const foods: Food[] = [
  {
    id: "apple",
    label: "Apple",
    to: "regular",
    rest: [92, 262],
    art: (
      <g strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M0 -12 C-8 -20 -24 -16 -24 0 C-24 14 -12 24 -4 20 C-2 19 2 19 4 20 C12 24 24 14 24 0 C24 -16 8 -20 0 -12 Z"
          fill="var(--color-leaf)"
          fillOpacity=".8"
          stroke={ink}
        />
        <path d="M0 -12 C0 -18 2 -22 4 -24" stroke={ink} />
        <path
          d="M3 -19 C8 -26 16 -24 18 -20 C12 -16 6 -16 3 -19 Z"
          fill="var(--color-leaf)"
          stroke={ink}
        />
      </g>
    ),
  },
  {
    id: "chips",
    label: "Potato chips",
    to: "limited",
    rest: [290, 258],
    art: (
      <g strokeWidth="1.75" strokeLinejoin="round">
        <path
          d="M-20 -26 L-14 -30 L-8 -26 L-2 -30 L4 -26 L10 -30 L16 -26 L20 -28 C24 -6 24 6 20 26 L14 22 L8 26 L2 22 L-4 26 L-10 22 L-16 26 L-20 24 C-24 6 -24 -6 -20 -26 Z"
          fill="var(--color-paper)"
          stroke={ink}
        />
        <ellipse
          cx="0"
          cy="0"
          rx="11"
          ry="8"
          fill="var(--color-chilli)"
          opacity=".85"
        />
        <rect x="-10" y="13" width="20" height="3" fill={ink} opacity=".4" />
      </g>
    ),
  },
  {
    id: "carrot",
    label: "Carrot",
    to: "regular",
    rest: [146, 262],
    art: (
      <g strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M-6 -14 C-10 -22 -8 -28 -4 -30 M0 -14 C0 -24 2 -30 6 -32 M6 -14 C10 -20 14 -24 18 -24"
          stroke="var(--color-leaf)"
          strokeWidth="2.5"
        />
        <path
          d="M-10 -14 C-4 -18 6 -18 10 -14 C10 0 4 16 0 26 C-4 16 -10 0 -10 -14 Z"
          fill="var(--color-mustard)"
          stroke={ink}
        />
        <path d="M-6 -4 H-1 M2 6 H6 M-4 14 H0" stroke={ink} />
      </g>
    ),
  },
  {
    id: "chocolate",
    label: "Chocolate bar",
    to: "limited",
    rest: [238, 262],
    art: (
      <g strokeWidth="1.75" strokeLinejoin="round">
        {/* Bare squares of chocolate on the left */}
        <rect
          x="-30"
          y="-14"
          width="34"
          height="30"
          rx="2"
          fill="var(--color-chilli)"
          fillOpacity=".55"
          stroke={ink}
        />
        <path d="M-13 -14 V16 M-30 1 H4" stroke={ink} strokeWidth="1.25" />
        {/* Wrapper still on the right, with a torn edge */}
        <path
          d="M-2 -16 L4 -10 L-2 -4 L4 2 L-2 8 L4 14 L-2 18 H30 V-16 Z"
          fill="var(--color-mustard)"
          stroke={ink}
        />
        <path d="M10 -4 H24 M10 4 H20" stroke={ink} strokeLinecap="round" />
      </g>
    ),
  },
];

export function SortIllustration({ className }: { className?: string }) {
  return (
    <figure className={className}>
      <svg
        viewBox="0 0 380 330"
        fill="none"
        aria-hidden
        className="fp-sort-art w-full text-ink"
      >
        {/* The question, like a card held up in class */}
        <g className="fp-sort-q">
          <rect
            x="90"
            y="14"
            width="200"
            height="34"
            rx="3"
            fill="var(--color-paper)"
            stroke={ink}
            strokeWidth="1.5"
          />
          <text
            x="190"
            y="36"
            textAnchor="middle"
            className="fill-current font-sans text-[11px] tracking-[0.12em] uppercase tabular-nums"
          >
            Regularly or in limit?
          </text>
        </g>

        {/* Two trays */}
        {(
          [
            ["regular", 40, "Regularly", "var(--color-regular)"],
            ["limited", 200, "In limit", "var(--color-limited)"],
          ] as const
        ).map(([id, x, label, colour]) => (
          <g key={id}>
            <rect
              className={`fp-sort-tray fp-sort-tray-${id}`}
              x={x}
              y="226"
              width="140"
              height="64"
              fill={colour}
              fillOpacity=".08"
              stroke={ink}
              strokeWidth="1.5"
            />
            <rect x={x} y="290" width="140" height="26" fill={colour} />
            <text
              x={x + 70}
              y="307"
              textAnchor="middle"
              className="fill-paper font-sans text-[11px] font-semibold tracking-[0.14em] uppercase tabular-nums"
            >
              {label}
            </text>
          </g>
        ))}

        {/* Foods: each one appears under the card, then drops into its tray */}
        {foods.map((f, i) => (
          <g
            key={f.id}
            className={`fp-sort-food fp-sort-to-${f.to}`}
            style={
              {
                "--x": `${f.rest[0]}px`,
                "--y": `${f.rest[1]}px`,
                animationDelay: `${(i * CYCLE) / foods.length}s`,
              } as React.CSSProperties
            }
          >
            {f.art}
            <text
              y="44"
              textAnchor="middle"
              className="fp-sort-label fill-current font-sans text-[10px] tracking-[0.1em] uppercase tabular-nums"
              style={{ animationDelay: `${(i * CYCLE) / foods.length}s` }}
            >
              {f.label}
            </text>
          </g>
        ))}

        <style>{`
          .fp-sort-food { transform: translate(var(--x), var(--y)) scale(.8); }
          .fp-sort-label { opacity: 0; }
          @media (prefers-reduced-motion: no-preference) {
            .fp-sort-food {
              opacity: 0;
              animation: fp-sort-drop ${CYCLE}s cubic-bezier(.5,0,.3,1) infinite;
            }
            .fp-sort-label { animation: fp-sort-label ${CYCLE}s ease infinite; }
            .fp-sort-tray-regular { animation: fp-sort-glow ${CYCLE / 2}s ease infinite; animation-delay: ${CYCLE * 0.18}s; }
            .fp-sort-tray-limited { animation: fp-sort-glow ${CYCLE / 2}s ease infinite; animation-delay: ${CYCLE * 0.43}s; }
          }
          /* One food's turn is the first quarter of the cycle; afterwards it
             rests in its tray until the cycle starts again. */
          @keyframes fp-sort-drop {
            0%        { opacity: 0; transform: translate(190px, 92px) scale(.6); }
            3%        { opacity: 1; transform: translate(190px, 110px) scale(1.15); }
            11%       { opacity: 1; transform: translate(190px, 110px) scale(1.15) rotate(0deg); }
            12%       { transform: translate(190px, 110px) scale(1.15) rotate(-4deg); }
            13%       { transform: translate(190px, 110px) scale(1.15) rotate(4deg); }
            14%       { transform: translate(190px, 110px) scale(1.15) rotate(0deg); }
            22%, 92%  { opacity: 1; transform: translate(var(--x), var(--y)) scale(.8); }
            98%, 100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(.8); }
          }
          @keyframes fp-sort-label {
            0%, 2%    { opacity: 0; }
            5%, 15%   { opacity: 1; }
            19%, 100% { opacity: 0; }
          }
          @keyframes fp-sort-glow {
            0%, 100% { fill-opacity: .08; }
            8%       { fill-opacity: .28; }
            30%      { fill-opacity: .08; }
          }
        `}</style>
      </svg>
      <figcaption className="mt-4 eyebrow text-ink-muted">
        In class, students sort real foods into what to eat regularly and what
        to keep in limit.
      </figcaption>
    </figure>
  );
}
