/**
 * Line drawing for the class section on wide screens: foods drop in one at
 * a time and are sorted into "Regular" or "Limited", the food code students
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
    id: "banana",
    label: "Banana",
    to: "regular",
    rest: [92, 262],
    art: (
      <g strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M-26 -6 C-18 16 14 20 28 -4 C18 6 -10 8 -22 -10 Z"
          fill="var(--color-mustard)"
          stroke={ink}
        />
        <path d="M28 -4 L32 -10" stroke={ink} />
      </g>
    ),
  },
  {
    id: "juice",
    label: "Fruit juice",
    to: "limited",
    rest: [290, 258],
    art: (
      <g strokeWidth="1.75" strokeLinejoin="round">
        <rect
          x="-16"
          y="-26"
          width="32"
          height="50"
          fill="var(--color-paper)"
          stroke={ink}
        />
        <path d="M-16 -16 H16" stroke={ink} />
        <path d="M6 -26 L12 -40 L20 -40" stroke={ink} strokeLinecap="round" />
        <circle cx="0" cy="2" r="8" fill="var(--color-chilli)" opacity=".85" />
        <rect x="-10" y="14" width="20" height="3" fill={ink} opacity=".4" />
      </g>
    ),
  },
  {
    id: "chana",
    label: "Roasted chana",
    to: "regular",
    rest: [146, 262],
    art: (
      <g strokeWidth="1.75" strokeLinecap="round">
        {[
          [-12, -6],
          [-2, -9],
          [8, -6],
          [-7, -1],
          [3, -2],
          [13, -1],
        ].map(([x, y]) => (
          <circle
            key={`${x}${y}`}
            cx={x}
            cy={y}
            r="4"
            fill="var(--color-mustard-wash)"
            stroke={ink}
          />
        ))}
        <path
          d="M-22 0 H22 C20 16 10 20 0 20 C-10 20 -20 16 -22 0 Z"
          fill="var(--color-paper)"
          stroke={ink}
          strokeLinejoin="round"
        />
      </g>
    ),
  },
  {
    id: "biscuits",
    label: "Cream biscuits",
    to: "limited",
    rest: [238, 262],
    art: (
      <g strokeWidth="1.75" strokeLinejoin="round">
        <path
          d="M-30 -14 L-26 -18 L-22 -14 L-18 -18 L-14 -14 L-10 -18 L-6 -14 L-2 -18 L2 -14 L6 -18 L10 -14 L14 -18 L18 -14 L22 -18 L26 -14 L30 -18"
          stroke={ink}
          fill="none"
        />
        <rect
          x="-30"
          y="-14"
          width="60"
          height="30"
          fill="var(--color-paper)"
          stroke={ink}
        />
        {[-14, 0, 14].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="1"
            r="6"
            fill="var(--color-mustard)"
            stroke={ink}
          />
        ))}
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
            x="110"
            y="14"
            width="160"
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
            className="fill-current font-mono text-[11px] tracking-[0.12em] uppercase"
          >
            Regular or limited?
          </text>
        </g>

        {/* Two trays */}
        {(
          [
            ["regular", 40, "Regular", "var(--color-regular)"],
            ["limited", 200, "Limited", "var(--color-limited)"],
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
              className="fill-paper font-mono text-[11px] font-semibold tracking-[0.14em] uppercase"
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
              className="fp-sort-label fill-current font-mono text-[10px] tracking-[0.1em] uppercase"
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
        In class, students sort real foods into regular and limited.
      </figcaption>
    </figure>
  );
}
