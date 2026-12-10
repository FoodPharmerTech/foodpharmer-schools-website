/**
 * A student in a black "Label Padhega India" tee, pointing right at the
 * "Our promises to schools" box. Wide screens only; decorative. Gentle idle
 * motion (bob, blink, pointing nudge) that stops when motion is reduced.
 */

const ink = "var(--color-ink)";
const skin = "var(--color-skin)";
const shade = "var(--color-skin-shade)";

export function PointingKid({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 320" fill="none" aria-hidden className={className}>
      {/* Ground shadow */}
      <ellipse
        className="fp-kid-shadow"
        cx="120"
        cy="304"
        rx="62"
        ry="7"
        fill={ink}
        opacity=".1"
      />

      <g className="fp-kid-body" strokeLinejoin="round" strokeLinecap="round">
        {/* Legs and shoes */}
        <path d="M100 250 V288" stroke={skin} strokeWidth="14" />
        <path d="M140 250 V288" stroke={skin} strokeWidth="14" />
        <path
          d="M86 286 H110 C114 286 116 290 116 294 H84 C84 290 84 286 86 286 Z"
          fill={ink}
        />
        <path
          d="M130 286 H154 C158 286 158 290 158 294 H126 C126 290 128 286 130 286 Z"
          fill={ink}
        />
        {/* Shorts */}
        <path
          d="M84 218 H156 L160 258 H124 L120 240 L116 258 H80 Z"
          fill="var(--color-ink-muted)"
        />

        {/* Arm resting on the hip (viewer's left) */}
        <path
          d="M78 138 C64 160 62 186 78 206"
          stroke={skin}
          strokeWidth="13"
          fill="none"
        />
        <circle cx="80" cy="208" r="8" fill={skin} />

        {/* Tee */}
        <path
          d="M84 122 C96 114 144 114 156 122 L176 140 L164 156 L156 150 L158 224 H82 L84 150 L76 156 L64 140 Z"
          fill={ink}
        />
        {/* Neck */}
        <path d="M110 112 V122 C114 126 126 126 130 122 V112 Z" fill={shade} />
        {/* Tee print, in the flag's colours */}
        <g
          textAnchor="middle"
          className="font-logo"
          style={{ fontSize: 17, letterSpacing: "0.04em" }}
        >
          <text x="120" y="158" fill="var(--color-saffron)">
            LABEL
          </text>
          <text x="120" y="176" fill="var(--color-paper)">
            PADHEGA
          </text>
          <text x="120" y="194" fill="var(--color-india-green)">
            INDIA
          </text>
        </g>

        {/* Pointing arm (viewer's right), pivots at the shoulder */}
        <g className="fp-kid-arm">
          <path
            d="M168 140 C196 132 222 124 246 116"
            stroke={skin}
            strokeWidth="13"
            fill="none"
          />
          {/* Sleeve over the shoulder */}
          <path d="M156 122 L178 138 L166 156 L152 146 Z" fill={ink} />
          {/* Hand with index finger out */}
          <path
            d="M240 108 C250 104 258 106 260 112 L282 106 C287 105 289 111 284 113 L262 120 C260 128 250 130 242 126 Z"
            fill={skin}
            stroke={shade}
            strokeWidth="1.5"
          />
        </g>

        {/* Head */}
        <g className="fp-kid-head">
          <circle cx="82" cy="80" r="8" fill={shade} />
          <circle cx="158" cy="80" r="8" fill={shade} />
          <ellipse cx="120" cy="78" rx="38" ry="40" fill={skin} />
          {/* Hair */}
          <path
            d="M82 74 C80 44 100 34 122 34 C146 34 162 48 158 74 C150 60 136 54 122 56 C108 50 92 58 82 74 Z"
            fill={ink}
          />
          {/* Eyes, looking towards the box */}
          <g className="fp-kid-eyes" fill={ink}>
            <ellipse cx="110" cy="82" rx="4" ry="5" />
            <ellipse cx="140" cy="82" rx="4" ry="5" />
          </g>
          {/* Cheeks and smile */}
          <circle
            cx="100"
            cy="96"
            r="5"
            fill="var(--color-chilli)"
            opacity=".15"
          />
          <circle
            cx="148"
            cy="96"
            r="5"
            fill="var(--color-chilli)"
            opacity=".15"
          />
          <path
            d="M116 100 C122 108 134 108 140 100"
            stroke={ink}
            strokeWidth="3"
            fill="none"
          />
        </g>
      </g>

      {/* "Look here" lines by the fingertip */}
      <g
        className="fp-kid-ping"
        stroke="var(--color-mustard)"
        strokeWidth="3.5"
        strokeLinecap="round"
      >
        <path d="M300 92 L314 82" />
        <path d="M304 108 H322" />
        <path d="M300 124 L314 134" />
      </g>

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .fp-kid-body { animation: fp-kid-bob 3.2s ease-in-out infinite; }
          .fp-kid-shadow {
            transform-origin: 120px 304px;
            animation: fp-kid-shadow 3.2s ease-in-out infinite;
          }
          .fp-kid-arm {
            transform-origin: 166px 140px;
            animation: fp-kid-point 3.2s ease-in-out infinite;
          }
          .fp-kid-eyes {
            transform-origin: 125px 82px;
            animation: fp-kid-blink 4.6s infinite;
          }
          .fp-kid-ping { animation: fp-kid-ping 1.6s ease-out infinite; }
        }
        @keyframes fp-kid-bob {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-4px); }
        }
        @keyframes fp-kid-shadow {
          0%, 100% { transform: scaleX(1); }
          50%      { transform: scaleX(.92); }
        }
        @keyframes fp-kid-point {
          0%, 40%, 100% { transform: rotate(0deg); }
          48%           { transform: rotate(-4deg) translateX(4px); }
          56%           { transform: rotate(0deg); }
          64%           { transform: rotate(-4deg) translateX(4px); }
          72%           { transform: rotate(0deg); }
        }
        @keyframes fp-kid-blink {
          0%, 94%, 100% { transform: scaleY(1); }
          97%           { transform: scaleY(.1); }
        }
        @keyframes fp-kid-ping {
          0%   { opacity: 0; transform: translateX(-6px); }
          30%  { opacity: 1; }
          100% { opacity: 0; transform: translateX(6px); }
        }
      `}</style>
    </svg>
  );
}
