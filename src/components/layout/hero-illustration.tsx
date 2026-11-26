export function HeroIllustration() {
  return (
    <div className="fem-hero-art" aria-hidden="true">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 420 290" fill="none">
        <defs>
          <pattern id="fem-hero-dots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="var(--border)" />
          </pattern>
        </defs>
        <rect x="10" y="10" width="400" height="270" rx="11" fill="url(#fem-hero-dots)" />
        <circle cx="210" cy="142" r="122" stroke="var(--border)" strokeDasharray="3 6" />
        <circle cx="210" cy="142" r="92" stroke="var(--border)" />
        <g className="orbit">
          <circle cx="210" cy="20" r="5" fill="var(--primary)" />
          <circle cx="210" cy="264" r="4" fill="var(--amber)" />
        </g>
        <path
          d="M85 80H135V110M335 65H288V110M85 210H135V177M335 220H288V177"
          stroke="var(--border)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <rect
          x="17"
          y="57"
          width="115"
          height="45"
          rx="6"
          fill="var(--card)"
          stroke="var(--border)"
        />
        <text x="29" y="75" fill="var(--muted-foreground)" fontSize="9" fontFamily="monospace">
          01 / UNDERSTAND
        </text>
        <text
          x="29"
          y="90"
          fill="var(--foreground)"
          fontSize="12"
          fontFamily="system-ui"
          fontWeight="650"
        >
          Mental model
        </text>
        <rect
          x="289"
          y="43"
          width="114"
          height="45"
          rx="6"
          fill="var(--card)"
          stroke="var(--border)"
        />
        <text x="301" y="61" fill="var(--muted-foreground)" fontSize="9" fontFamily="monospace">
          02 / BUILD
        </text>
        <text
          x="301"
          y="76"
          fill="var(--foreground)"
          fontSize="12"
          fontFamily="system-ui"
          fontWeight="650"
        >
          Working code
        </text>
        <rect
          x="17"
          y="190"
          width="115"
          height="45"
          rx="6"
          fill="var(--card)"
          stroke="var(--border)"
        />
        <text x="29" y="208" fill="var(--muted-foreground)" fontSize="9" fontFamily="monospace">
          03 / DEBUG
        </text>
        <text
          x="29"
          y="223"
          fill="var(--foreground)"
          fontSize="12"
          fontFamily="system-ui"
          fontWeight="650"
        >
          Find the why
        </text>
        <rect
          x="289"
          y="199"
          width="114"
          height="45"
          rx="6"
          fill="var(--card)"
          stroke="var(--border)"
        />
        <text x="301" y="217" fill="var(--muted-foreground)" fontSize="9" fontFamily="monospace">
          04 / REFINE
        </text>
        <text
          x="301"
          y="232"
          fill="var(--foreground)"
          fontSize="12"
          fontFamily="system-ui"
          fontWeight="650"
        >
          Think in systems
        </text>
        <rect
          x="115"
          y="95"
          width="190"
          height="95"
          rx="9"
          fill="var(--code)"
          stroke="var(--border)"
        />
        <path d="M115 116H305" stroke="#ffffff25" />
        <circle cx="128" cy="106" r="2.5" fill="#eba98d" />
        <circle cx="137" cy="106" r="2.5" fill="#efcc88" />
        <circle cx="146" cy="106" r="2.5" fill="#a0e9b9" />
        <text x="130" y="139" fill="#a0e9b9" fontFamily="monospace" fontSize="12">
          $ learn --by-doing
        </text>
        <text x="130" y="156" fill="#e6edf5" fontFamily="monospace" fontSize="10.5">
          understand → implement
        </text>
        <text x="130" y="173" fill="#aabbcb" fontFamily="monospace" fontSize="10.5">
          → test → improve
        </text>
        <rect className="pulse" x="224" y="164" width="6" height="10" fill="#a0e9b9" />
        <circle className="signal" cx="135" cy="80" r="3" fill="var(--primary)" />
      </svg>
    </div>
  );
}
