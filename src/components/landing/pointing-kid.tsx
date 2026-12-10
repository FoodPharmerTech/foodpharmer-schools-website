/**
 * A student in a black "Label Padhega India" tee, pointing right at the
 * "Our promises to schools" box. Wide screens only; decorative.
 *
 * Idle motion is layered so it reads as one living figure: a slow breath
 * (body bob + shadow), a gentle head tilt, the arm easing up and down, and a
 * small poke from the elbow with "look here" lines drawing out from the
 * fingertip. Every loop is a sine-like ease, so nothing snaps. With reduced
 * motion the kid stands still.
 */

const ink = "var(--color-ink)";
const skin = "var(--color-skin)";
const shade = "var(--color-skin-shade)";

export function PointingKid({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 330" fill="none" aria-hidden className={className}>
      {/* Ground shadow */}
      <ellipse
        className="kid-shadow"
        cx="130"
        cy="314"
        rx="64"
        ry="7"
        fill={ink}
        opacity=".1"
      />

      <g className="kid-body">
        {/* Legs, socks, shoes */}
        <rect x="110" y="266" width="16" height="36" rx="8" fill={skin} />
        <rect x="134" y="266" width="16" height="36" rx="8" fill={skin} />
        <rect
          x="109"
          y="290"
          width="18"
          height="10"
          rx="2"
          fill="var(--color-paper)"
        />
        <rect
          x="133"
          y="290"
          width="18"
          height="10"
          rx="2"
          fill="var(--color-paper)"
        />
        <path d="M104 299 H128 V310 H97 C97 303 99 299 104 299 Z" fill={ink} />
        <path d="M132 299 H156 C161 299 163 303 163 310 H132 Z" fill={ink} />

        {/* Shorts */}
        <path
          d="M86 234 H174 L178 274 C164 278 150 278 138 275 L130 254 L122 275 C110 278 96 278 82 274 Z"
          fill="var(--color-ink-muted)"
        />
        {/* Relaxed arm at the side (viewer's left) */}
        <path
          d="M86 160 C76 186 73 210 79 231"
          stroke={skin}
          strokeWidth="15"
          strokeLinecap="round"
        />
        <circle cx="80" cy="235" r="9" fill={skin} />

        {/* Tee */}
        <path
          d="M92 152 C95 145 104 142 114 142 H146 C156 142 165 145 168 152 L174 242 C150 248 110 248 86 242 Z"
          fill={ink}
        />
        <path d="M94 148 C84 154 77 166 72 182 L93 188 L102 156 Z" fill={ink} />

        {/* Neck and collar */}
        <path d="M120 130 H140 V148 C134 153 126 153 120 148 Z" fill={shade} />
        <path
          d="M114 145 C122 154 138 154 146 145"
          stroke="var(--color-paper)"
          strokeOpacity=".18"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Tee print, in the flag's colours */}
        <g
          textAnchor="middle"
          className="font-logo"
          style={{ fontSize: 16, letterSpacing: "0.05em" }}
        >
          <text x="130" y="186" fill="var(--color-saffron)">
            LABEL
          </text>
          <text x="130" y="203" fill="var(--color-paper)">
            PADHEGA
          </text>
          <text x="130" y="220" fill="var(--color-india-green-light)">
            INDIA
          </text>
        </g>

        {/* Head, tilts gently from the neck */}
        <g className="kid-head">
          <circle cx="91" cy="102" r="9" fill={shade} />
          <circle cx="169" cy="102" r="9" fill={shade} />
          <ellipse cx="130" cy="98" rx="40" ry="42" fill={skin} />
          {/* Hair with a side-swept fringe */}
          <path
            d="M90 94 C85 64 104 50 131 50 C157 50 175 64 170 94 C166 82 159 75 151 72 C141 81 119 83 104 74 C97 79 92 86 90 94 Z"
            fill={ink}
          />
          {/* Brows */}
          <path
            d="M110 88 C115 85 120 85 124 87 M138 87 C142 85 147 85 152 88"
            stroke={ink}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Eyes, glancing towards the box */}
          <g className="kid-eyes">
            <ellipse cx="119" cy="100" rx="4.5" ry="5.5" fill={ink} />
            <ellipse cx="146" cy="100" rx="4.5" ry="5.5" fill={ink} />
            <circle cx="120.5" cy="98" r="1.4" fill="var(--color-paper)" />
            <circle cx="147.5" cy="98" r="1.4" fill="var(--color-paper)" />
          </g>
          {/* Nose, cheeks, open smile */}
          <path
            d="M134 106 C137 109 136 112 132 113"
            stroke={shade}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse
            cx="109"
            cy="114"
            rx="6"
            ry="4"
            fill="var(--color-chilli)"
            opacity=".14"
          />
          <ellipse
            cx="155"
            cy="114"
            rx="6"
            ry="4"
            fill="var(--color-chilli)"
            opacity=".14"
          />
          <path d="M121 119 C127 128 139 128 145 119 Z" fill={ink} />
          <path
            d="M126 124 C130 127 136 127 140 124 C137 122 129 122 126 124 Z"
            fill="var(--color-chilli)"
            opacity=".7"
          />
        </g>

        {/* Pointing arm: eases up and down from the shoulder */}
        <g className="kid-arm">
          <path
            d="M176 157 L206 150"
            stroke={skin}
            strokeWidth="15"
            strokeLinecap="round"
          />
          {/* Sleeve over the upper arm */}
          <path
            d="M146 146 L186.5 140.9 C193 152 194 159 192.1 166.3 L160 175 C152 166 148 156 146 146 Z"
            fill={ink}
          />

          {/* Forearm + hand: a small poke from the elbow */}
          <g className="kid-forearm">
            <path
              d="M206 150 L246 138"
              stroke={skin}
              strokeWidth="14"
              strokeLinecap="round"
            />
            <g transform="translate(246 138) rotate(-17)">
              {/* Fist */}
              <rect x="-4" y="-9" width="25" height="20" rx="9" fill={skin} />
              {/* Index finger */}
              <rect x="14" y="-9" width="28" height="8" rx="4" fill={skin} />
              {/* Thumb resting on the curled fingers */}
              <rect x="3" y="-13" width="15" height="7" rx="3.5" fill={skin} />
              <path
                d="M4 -6 C9 -5 14 -5 18 -6"
                stroke={shade}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {/* Finger creases */}
              <path
                d="M17 -1 H30 M15 4 H20 M14 8 H19"
                stroke={shade}
                strokeWidth="1.4"
                strokeLinecap="round"
              />

              {/* "Look here" lines from the fingertip */}
              <g
                className="kid-ping"
                stroke="var(--color-mustard)"
                strokeWidth="3.5"
                strokeLinecap="round"
              >
                <path d="M51 -15 L62 -25" pathLength={1} />
                <path d="M53 -5 H68" pathLength={1} />
                <path d="M51 5 L62 15" pathLength={1} />
              </g>
            </g>
          </g>
        </g>
      </g>

      <style>{`
        .kid-ping path { stroke-dasharray: 1; stroke-dashoffset: 1; }
        @media (prefers-reduced-motion: no-preference) {
          .kid-body, .kid-head, .kid-arm, .kid-forearm, .kid-shadow {
            will-change: transform;
          }
          /* Breath: 2.6s each way, sine-like */
          .kid-body {
            animation: kid-bob 2.6s cubic-bezier(.37,0,.63,1) infinite alternate;
          }
          .kid-shadow {
            transform-box: fill-box;
            transform-origin: center;
            animation: kid-shadow 2.6s cubic-bezier(.37,0,.63,1) infinite alternate;
          }
          .kid-head {
            transform-origin: 130px 146px;
            animation: kid-tilt 5.2s cubic-bezier(.37,0,.63,1) infinite alternate;
          }
          .kid-arm {
            transform-origin: 160px 160px;
            animation: kid-arm 2.6s cubic-bezier(.37,0,.63,1) infinite alternate;
          }
          .kid-forearm {
            transform-origin: 206px 150px;
            animation: kid-poke 4s infinite;
          }
          .kid-eyes {
            transform-box: fill-box;
            transform-origin: center;
            animation: kid-blink 5s infinite;
          }
          .kid-ping path { animation: kid-ping 4s infinite; }
          .kid-ping path:nth-child(2) { animation-delay: .06s; }
          .kid-ping path:nth-child(3) { animation-delay: .12s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .kid-ping path { stroke-dashoffset: 0; }
        }
        @keyframes kid-bob {
          from { transform: translateY(0); }
          to   { transform: translateY(-3px); }
        }
        @keyframes kid-shadow {
          from { transform: scaleX(1); opacity: .1; }
          to   { transform: scaleX(.93); opacity: .07; }
        }
        @keyframes kid-tilt {
          from { transform: rotate(-1.5deg); }
          to   { transform: rotate(2deg); }
        }
        @keyframes kid-arm {
          from { transform: rotate(1deg); }
          to   { transform: rotate(-2.5deg); }
        }
        /* Two soft pokes, then a rest */
        @keyframes kid-poke {
          0%, 50%, 100% { transform: rotate(0deg); animation-timing-function: cubic-bezier(.33,0,.2,1); }
          58%           { transform: rotate(-7deg); animation-timing-function: cubic-bezier(.5,0,.5,1); }
          67%           { transform: rotate(0deg); animation-timing-function: cubic-bezier(.33,0,.2,1); }
          75%           { transform: rotate(-7deg); animation-timing-function: cubic-bezier(.5,0,.5,1); }
          85%           { transform: rotate(0deg); }
        }
        /* Lines draw out on the second poke, then fade */
        @keyframes kid-ping {
          0%, 70%  { stroke-dashoffset: 1; opacity: 0; }
          74%      { opacity: 1; }
          82%      { stroke-dashoffset: 0; opacity: 1; }
          94%, 100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes kid-blink {
          0%, 93%, 100% { transform: scaleY(1); }
          95.5%         { transform: scaleY(.1); }
        }
      `}</style>
    </svg>
  );
}
