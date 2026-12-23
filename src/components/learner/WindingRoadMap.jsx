import { Check, Flag, MapPin } from 'lucide-react';
import { ROAD_MILESTONES } from '../../utils/constants';
import { LearnerCarSvg, LearnerScooterSvg } from '../ui';

// Desktop sweeping S-curve coordinates (viewBox 0 0 960 310)
const DESKTOP_POINTS = [
  { x: 75, y: 215, labelPos: 'bottom' },   // 1. Enquiry
  { x: 210, y: 98, labelPos: 'top' },      // 2. Trial
  { x: 355, y: 222, labelPos: 'bottom' },  // 3. Enrolled
  { x: 485, y: 112, labelPos: 'top' },     // 4. Lessons
  { x: 635, y: 216, labelPos: 'bottom' },  // 5. Learner's Licence
  { x: 765, y: 102, labelPos: 'top' },     // 6. RTO Test
  { x: 890, y: 185, labelPos: 'bottom' },  // 7. Licence
];

const DESKTOP_ROAD_PATH =
  'M 40 228 C 110 228, 130 98, 210 98 C 295 98, 275 222, 355 222 C 430 222, 415 112, 485 112 C 565 112, 555 216, 635 216 C 710 216, 695 102, 765 102 C 835 102, 835 185, 922 185';

// Mobile vertical winding road coordinates (viewBox 0 0 360 660)
const MOBILE_POINTS = [
  { x: 86, y: 58, side: 'right' },    // 1. Enquiry
  { x: 274, y: 148, side: 'left' },   // 2. Trial
  { x: 86, y: 238, side: 'right' },   // 3. Enrolled
  { x: 274, y: 328, side: 'left' },   // 4. Lessons
  { x: 86, y: 418, side: 'right' },   // 5. Learner's Licence
  { x: 274, y: 508, side: 'left' },   // 6. RTO Test
  { x: 180, y: 600, side: 'center' }, // 7. Licence
];

const MOBILE_ROAD_PATH =
  'M 86 20 C 86 78, 274 88, 274 148 C 274 208, 86 178, 86 238 C 86 298, 274 268, 274 328 C 274 388, 86 358, 86 418 C 86 478, 274 448, 274 508 C 274 562, 180 545, 180 622';

function getMilestoneStatus(stageKey, currentStage) {
  const currentIdx = ROAD_MILESTONES.findIndex((m) => m.key === currentStage);
  const idx = ROAD_MILESTONES.findIndex((m) => m.key === stageKey);
  if (idx < currentIdx) return 'done';
  if (idx === currentIdx) return 'current';
  return 'upcoming';
}

export function WindingRoadMap({
  currentStage,
  selectedStage,
  onSelectStage,
  vehicleType = 'car',
  milestoneData = {},
}) {
  const currentIdx = Math.max(
    0,
    ROAD_MILESTONES.findIndex((m) => m.key === currentStage)
  );
  const progressRatio = (currentIdx + 0.08) / ROAD_MILESTONES.length;
  const VehicleSvg = vehicleType === 'two-wheeler' ? LearnerScooterSvg : LearnerCarSvg;

  return (
    <div className="road-card overflow-hidden bg-white">
      {/* Compact Legend Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-paper-line bg-paper-warm px-4 py-2.5">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-lplate" aria-hidden="true" />
          <h2 className="font-display text-sm font-black uppercase tracking-wide text-asphalt">
            Your Road to Licence
          </h2>
          <span className="rounded bg-asphalt px-1.5 py-0.5 font-display text-[10px] font-bold text-signal">
            Stage {currentIdx + 1} of {ROAD_MILESTONES.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-asphalt/80">
          <span className="inline-flex items-center gap-1">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-asphalt bg-go text-white">
              <Check className="h-2.5 w-2.5" strokeWidth={3.5} aria-hidden="true" />
            </span>
            Done
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-asphalt bg-signal" />
            You are here
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-dashed border-asphalt/50 bg-paper" />
            Next
          </span>
        </div>
      </div>

      {/* DESKTOP / TABLET: Sweeping horizontal winding SVG road */}
      <div className="relative hidden bg-[#F3F2EA] px-3 py-4 md:block">
        <div className="relative mx-auto max-w-[960px]">
          <svg
            viewBox="0 0 960 310"
            className="h-auto w-full select-none overflow-visible"
            role="img"
            aria-label={`Winding road showing 7 licence milestones. Currently at ${ROAD_MILESTONES[currentIdx]?.label}.`}
          >
            {/* Subtle grass/curb terrain blobs */}
            <path
              d="M 40 280 Q 190 250, 350 285 T 700 278 T 940 265 L 960 310 L 0 310 Z"
              fill="#E5E4D9"
            />
            {/* Small Pune landmark trees / cones for playful non-generic character */}
            <circle cx="132" cy="148" r="14" fill="#1E8E5A" opacity="0.2" />
            <circle cx="145" cy="156" r="10" fill="#1E8E5A" opacity="0.28" />
            <circle cx="545" cy="68" r="16" fill="#1E8E5A" opacity="0.18" />
            <circle cx="564" cy="76" r="10" fill="#1E8E5A" opacity="0.25" />
            <circle cx="826" cy="242" r="14" fill="#1E8E5A" opacity="0.2" />

            {/* White outer road curb */}
            <path
              d={DESKTOP_ROAD_PATH}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="54"
              strokeLinecap="round"
            />
            {/* Dark curb border */}
            <path
              d={DESKTOP_ROAD_PATH}
              fill="none"
              stroke="#1F2328"
              strokeWidth="46"
              strokeLinecap="round"
              opacity="0.15"
            />
            {/* Asphalt road surface */}
            <path
              d={DESKTOP_ROAD_PATH}
              fill="none"
              stroke="#1F2328"
              strokeWidth="40"
              strokeLinecap="round"
            />
            {/* Go-green progress highlight edge along driven section */}
            <path
              d={DESKTOP_ROAD_PATH}
              fill="none"
              stroke="#1E8E5A"
              strokeWidth="40"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${Math.min(100, progressRatio * 100)} 100`}
              opacity="0.28"
            />
            {/* Signature dashed signal-yellow center lane marking */}
            <path
              d={DESKTOP_ROAD_PATH}
              fill="none"
              stroke="#FFC400"
              strokeWidth="3.5"
              strokeDasharray="12 12"
              strokeLinecap="round"
            />

            {/* Start marker */}
            <g transform="translate(24, 214)">
              <rect x="0" y="0" width="32" height="16" rx="4" fill="#1F2328" />
              <text
                x="16"
                y="11"
                textAnchor="middle"
                fill="#FFC400"
                fontSize="8.5"
                fontWeight="900"
                fontFamily="Overpass, sans-serif"
              >
                START
              </text>
            </g>

            {/* Finish checkered flag at Licence */}
            <g transform="translate(914, 152)">
              <line x1="0" y1="30" x2="0" y2="2" stroke="#1F2328" strokeWidth="3" />
              <rect x="0" y="2" width="22" height="14" fill="#FFFFFF" stroke="#1F2328" strokeWidth="2" />
              <rect x="0" y="2" width="7" height="7" fill="#1F2328" />
              <rect x="14" y="2" width="8" height="7" fill="#1F2328" />
              <rect x="7" y="9" width="7" height="7" fill="#1F2328" />
            </g>

            {/* Milestone nodes rendered inside SVG for razor-sharp alignment */}
            {ROAD_MILESTONES.map((m, idx) => {
              const pt = DESKTOP_POINTS[idx];
              const status = getMilestoneStatus(m.key, currentStage);
              const isSelected = selectedStage === m.key;
              const isCurrent = status === 'current';
              const isDone = status === 'done';
              // When the learner's vehicle sits on top of a 'top'-labelled milestone,
              // flip its label pill BELOW the road so the vehicle never overlaps text.
              const effectiveLabelPos = isCurrent && pt.labelPos === 'top' ? 'bottom' : pt.labelPos;
              const labelY = effectiveLabelPos === 'top' ? pt.y - 36 : pt.y + 42;
              const subY = effectiveLabelPos === 'top' ? pt.y - 24 : pt.y + 56;
              const meta = milestoneData[m.key];

              return (
                <g
                  key={m.key}
                  transform={`translate(0,0)`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${m.label} milestone, ${status}${isSelected ? ', selected' : ''}. Press Enter for details.`}
                  onClick={() => onSelectStage(m.key)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectStage(m.key);
                    }
                  }}
                  className="cursor-pointer outline-none focus-visible:opacity-100"
                >
                  {/* Selection halo */}
                  {isSelected && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="26"
                      fill="none"
                      stroke="#D7262B"
                      strokeWidth="3.5"
                      strokeDasharray="6 4"
                    />
                  )}

                  {/* Pulse ring for current stage */}
                  {isCurrent && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="21"
                      fill="#FFC400"
                      className="animate-pulse-ring"
                      style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
                    />
                  )}

                  {/* Main milestone circle */}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isCurrent ? 19 : 16}
                    fill={isDone ? '#1E8E5A' : isCurrent ? '#FFC400' : '#FAFAF7'}
                    stroke="#1F2328"
                    strokeWidth={isSelected ? 4 : 3}
                    strokeDasharray={status === 'upcoming' ? '4 3' : undefined}
                  />

                  {/* Icon / Number */}
                  {isDone ? (
                    <path
                      d={`M ${pt.x - 6} ${pt.y + 0.5} L ${pt.x - 1.5} ${pt.y + 5} L ${pt.x + 6.5} ${pt.y - 4.5}`}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : (
                    <text
                      x={pt.x}
                      y={pt.y + 5}
                      textAnchor="middle"
                      fill="#1F2328"
                      fontSize="13"
                      fontWeight="900"
                      fontFamily="Overpass, sans-serif"
                    >
                      {idx + 1}
                    </text>
                  )}

                  {/* Label Pill Background for high contrast over grass/road */}
                  <rect
                    x={pt.x - 56}
                    y={effectiveLabelPos === 'top' ? pt.y - 54 : pt.y + 26}
                    width="112"
                    height="36"
                    rx="8"
                    fill={isSelected ? '#1F2328' : '#FFFFFF'}
                    stroke="#1F2328"
                    strokeWidth={isSelected ? 2 : 1.5}
                    opacity={isSelected ? 1 : 0.96}
                  />
                  <text
                    x={pt.x}
                    y={labelY + 1}
                    textAnchor="middle"
                    fill={isSelected ? '#FFC400' : '#1F2328'}
                    fontSize="11.5"
                    fontWeight="800"
                    fontFamily="Overpass, sans-serif"
                  >
                    {m.shortLabel}
                  </text>
                  <text
                    x={pt.x}
                    y={subY - 1}
                    textAnchor="middle"
                    fill={isSelected ? '#FAFAF7' : '#5A6068'}
                    fontSize="9.5"
                    fontWeight="700"
                    fontFamily="Atkinson Hyperlegible, sans-serif"
                  >
                    {meta?.date?.slice(0, 18) || (isDone ? 'Completed' : isCurrent ? 'Current stage' : 'Upcoming')}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Learner's Vehicle positioned smoothly right over the current stage */}
          {DESKTOP_POINTS[currentIdx] && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
              style={{
                left: `${(DESKTOP_POINTS[currentIdx].x / 960) * 100}%`,
                top: `${((DESKTOP_POINTS[currentIdx].y - 10) / 310) * 100}%`,
              }}
              aria-hidden="true"
            >
              <div className="flex flex-col items-center animate-vehicle-idle">
                <span className="mb-0.5 rounded-md border border-asphalt bg-lplate px-1.5 py-0.5 font-display text-[9px] font-black uppercase tracking-wider text-white shadow-sm">
                  You
                </span>
                <VehicleSvg className="h-10 w-16 drop-shadow-[0_3px_2px_rgba(31,35,40,0.3)]" />
              </div>
            </div>
          )}
        </div>
        <p className="mt-1 text-center text-xs font-bold text-muted">
          Tap any milestone sign on the road to see what is done and what comes next.
        </p>
      </div>

      {/* MOBILE: Crisp vertical winding road with large thumb-friendly tap targets */}
      <div className="relative bg-[#F3F2EA] px-2 py-4 md:hidden">
        <div className="relative mx-auto max-w-[360px]">
          <svg
            viewBox="0 0 360 650"
            className="h-auto w-full select-none"
            aria-hidden="true"
          >
            {/* Curb */}
            <path
              d={MOBILE_ROAD_PATH}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="44"
              strokeLinecap="round"
            />
            {/* Asphalt */}
            <path
              d={MOBILE_ROAD_PATH}
              fill="none"
              stroke="#1F2328"
              strokeWidth="34"
              strokeLinecap="round"
            />
            {/* Green progress edge */}
            <path
              d={MOBILE_ROAD_PATH}
              fill="none"
              stroke="#1E8E5A"
              strokeWidth="34"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${Math.min(100, progressRatio * 100)} 100`}
              opacity="0.3"
            />
            {/* Center dashed line */}
            <path
              d={MOBILE_ROAD_PATH}
              fill="none"
              stroke="#FFC400"
              strokeWidth="3"
              strokeDasharray="10 10"
              strokeLinecap="round"
            />
          </svg>

          {/* Interactive HTML button overlay on mobile for crisp typography & 48px+ touch targets */}
          {ROAD_MILESTONES.map((m, idx) => {
            const pt = MOBILE_POINTS[idx];
            const status = getMilestoneStatus(m.key, currentStage);
            const isSelected = selectedStage === m.key;
            const isCurrent = status === 'current';
            const isDone = status === 'done';
            const meta = milestoneData[m.key];

            return (
              <div
                key={m.key}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${(pt.x / 360) * 100}%`,
                  top: `${(pt.y / 650) * 100}%`,
                }}
              >
                {/* Vehicle perched directly above current node */}
                {isCurrent && (
                  <div
                    className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 animate-vehicle-idle"
                    aria-hidden="true"
                  >
                    <VehicleSvg className="h-9 w-14 drop-shadow" />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onSelectStage(m.key)}
                  aria-label={`${m.label} — ${status}`}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-asphalt font-display text-sm font-black shadow-[0_2px_0_#1F2328] ${
                    isDone
                      ? 'bg-go text-white'
                      : isCurrent
                        ? 'bg-signal text-asphalt'
                        : 'border-dashed bg-paper text-asphalt'
                  } ${isSelected ? 'ring-4 ring-lplate' : ''}`}
                >
                  {isDone ? (
                    <Check className="h-5 w-5" strokeWidth={3.2} aria-hidden="true" />
                  ) : idx === ROAD_MILESTONES.length - 1 ? (
                    <Flag className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    idx + 1
                  )}
                </button>

                {/* Side Label Card */}
                <button
                  type="button"
                  onClick={() => onSelectStage(m.key)}
                  className={`absolute top-1/2 -translate-y-1/2 rounded-xl border-2 px-2.5 py-1.5 text-left shadow-[0_2px_0_#1F2328] ${
                    isSelected
                      ? 'border-asphalt bg-asphalt text-white'
                      : 'border-asphalt bg-white text-asphalt'
                  } ${
                    pt.side === 'right'
                      ? 'left-14 w-[156px]'
                      : pt.side === 'left'
                        ? 'right-14 w-[156px]'
                        : 'top-14 left-1/2 w-[204px] -translate-x-1/2 translate-y-0 text-center'
                  }`}
                >
                  <p
                    className={`font-display text-xs font-black leading-tight ${
                      isSelected ? 'text-signal' : 'text-asphalt'
                    }`}
                  >
                    {m.label}
                  </p>
                  <p
                    className={`mt-0.5 text-[10px] font-bold leading-tight ${
                      isSelected ? 'text-white/80' : 'text-muted'
                    }`}
                  >
                    {isCurrent
                      ? 'You are here'
                      : meta?.date || (isDone ? 'Done' : 'Upcoming')}
                  </p>
                </button>
              </div>
            );
          })}
        </div>
        <p className="mt-10 text-center text-xs font-bold text-muted">
          Tap any milestone to inspect progress & next steps.
        </p>
      </div>
    </div>
  );
}
