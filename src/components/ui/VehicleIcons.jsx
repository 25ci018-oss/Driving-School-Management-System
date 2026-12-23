/**
 * Custom crisp SVGs tailored to Pune's FirstGear Driving School.
 * Used on the Learner winding road, header logo, and Scheduler lane headers.
 */

export function LPlateMark({ size = 32, className = '' }) {
  return (
    <span
      className={`l-plate-badge inline-flex items-center justify-center rounded-md ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span
        className="font-display font-black leading-none text-lplate"
        style={{ fontSize: Math.round(size * 0.68) }}
      >
        L
      </span>
    </span>
  );
}

/**
 * Side-profile dual-control training car SVG (signal yellow body + red L-plate roof sign)
 */
export function LearnerCarSvg({ className = 'w-14 h-9' }) {
  return (
    <svg viewBox="0 0 88 52" className={className} aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="44" cy="46" rx="34" ry="4.5" fill="#1F2328" opacity="0.22" />
      {/* Roof L-plate training sign */}
      <rect x="34" y="4" width="18" height="12" rx="2" fill="#FFFFFF" stroke="#1F2328" strokeWidth="2.5" />
      <text
        x="43"
        y="13.5"
        textAnchor="middle"
        fill="#D7262B"
        fontSize="10"
        fontWeight="900"
        fontFamily="Overpass, sans-serif"
      >
        L
      </text>
      {/* Cabin */}
      <path
        d="M22 28 L31 16 H57 L66 28 Z"
        fill="#FFC400"
        stroke="#1F2328"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Windows */}
      <path d="M27.5 27 L33.5 19 H43 V27 Z" fill="#E8F1F5" stroke="#1F2328" strokeWidth="2" />
      <path d="M46 19 H55 L60.5 27 H46 Z" fill="#E8F1F5" stroke="#1F2328" strokeWidth="2" />
      {/* Body */}
      <path
        d="M10 34 C10 29 14 27 20 27 H68 C75 27 79 30 79 36 V40 C79 42 77 43 75 43 H13 C11 43 10 41.5 10 39.5 Z"
        fill="#FFC400"
        stroke="#1F2328"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Racing/school stripe */}
      <rect x="13" y="34" width="63" height="3.5" fill="#1F2328" />
      {/* Headlight & Tail light */}
      <rect x="73" y="30" width="5" height="4.5" rx="1.5" fill="#FFFFFF" stroke="#1F2328" strokeWidth="1.5" />
      <rect x="10" y="30" width="4.5" height="4.5" rx="1.2" fill="#D7262B" stroke="#1F2328" strokeWidth="1.5" />
      {/* Wheels */}
      <circle cx="26" cy="41.5" r="8" fill="#1F2328" />
      <circle cx="26" cy="41.5" r="3.6" fill="#FAFAF7" />
      <circle cx="63" cy="41.5" r="8" fill="#1F2328" />
      <circle cx="63" cy="41.5" r="3.6" fill="#FAFAF7" />
    </svg>
  );
}

/**
 * Side-profile gearless training scooter SVG (signal yellow body + red L-plate badge)
 */
export function LearnerScooterSvg({ className = 'w-14 h-9' }) {
  return (
    <svg viewBox="0 0 88 54" className={className} aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="44" cy="48" rx="28" ry="4" fill="#1F2328" opacity="0.22" />
      {/* Rear L-plate flag */}
      <rect x="10" y="13" width="13" height="12" rx="2" fill="#FFFFFF" stroke="#1F2328" strokeWidth="2.2" />
      <text
        x="16.5"
        y="22.5"
        textAnchor="middle"
        fill="#D7262B"
        fontSize="9.5"
        fontWeight="900"
        fontFamily="Overpass, sans-serif"
      >
        L
      </text>
      <line x1="16.5" y1="25" x2="18" y2="33" stroke="#1F2328" strokeWidth="2.2" />
      {/* Seat */}
      <path d="M23 28 H43 C46 28 47 31 44 33 H22 C20 33 20 28 23 28 Z" fill="#1F2328" />
      {/* Main rear body */}
      <path
        d="M17 33 H44 L47 41 H18 C15 41 14 36 17 33 Z"
        fill="#FFC400"
        stroke="#1F2328"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Floorboard */}
      <path d="M44 41 H58 L61 39" fill="none" stroke="#1F2328" strokeWidth="4.5" strokeLinecap="round" />
      {/* Front apron & handlebar */}
      <path
        d="M55 40 L60 19 H68 L64 40 Z"
        fill="#FFC400"
        stroke="#1F2328"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Handlebar + mirror */}
      <path d="M56 17 H69" stroke="#1F2328" strokeWidth="4" strokeLinecap="round" />
      <path d="M62 17 L59 9" stroke="#1F2328" strokeWidth="2.2" />
      <circle cx="58.5" cy="8.5" r="3" fill="#E8F1F5" stroke="#1F2328" strokeWidth="1.8" />
      {/* Headlight */}
      <ellipse cx="69" cy="21" rx="3.2" ry="3.8" fill="#FFFFFF" stroke="#1F2328" strokeWidth="2" />
      {/* Wheels */}
      <circle cx="24" cy="43" r="7.5" fill="#1F2328" />
      <circle cx="24" cy="43" r="3.2" fill="#FAFAF7" />
      <circle cx="64" cy="43" r="7.5" fill="#1F2328" />
      <circle cx="64" cy="43" r="3.2" fill="#FAFAF7" />
    </svg>
  );
}
