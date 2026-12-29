export function VacuumCutaway() {
  return (
    <div className="cutaway-wrap" aria-hidden="true">
      <svg
        className="cutaway-svg"
        viewBox="0 0 360 190"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer titanium wall */}
        <path
          d="M110 26H250V146C250 154 244 160 236 160H124C116 160 110 154 110 146V26Z"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="2.2"
        />
        {/* Inner titanium liner */}
        <path
          d="M126 36H234V136C234 142 229 147 223 147H137C131 147 126 142 126 136V36Z"
          stroke="var(--accent)"
          strokeWidth="2"
        />
        {/* Copper thermal radiation shield layer */}
        <path
          d="M121 31H239V141C239 148 233 153 226 153H134C127 153 121 148 121 141V31Z"
          stroke="var(--accent)"
          strokeOpacity="0.42"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        {/* Subtle horizontal water level shimmer */}
        <path
          d="M134 88C152 80 166 96 184 88C202 80 214 94 226 87"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Callout leader lines */}
        <line x1="239" y1="62" x2="278" y2="62" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
        <circle cx="239" cy="62" r="2.5" fill="var(--accent)" />
        <text x="284" y="65" fill="currentColor" fillOpacity="0.72" fontSize="10" fontFamily="DM Mono, monospace">
          Vacuum
        </text>

        <line x1="121" y1="112" x2="82" y2="112" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
        <circle cx="121" cy="112" r="2.5" fill="var(--accent)" />
        <text x="26" y="115" fill="currentColor" fillOpacity="0.72" fontSize="10" fontFamily="DM Mono, monospace">
          Ti Liner
        </text>
      </svg>
    </div>
  );
}
