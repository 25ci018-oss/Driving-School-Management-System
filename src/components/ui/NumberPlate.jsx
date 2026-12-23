import { AlertTriangle, CheckCircle2, Wrench } from 'lucide-react';

const HEALTH_MAP = {
  good: {
    label: 'Road ready',
    short: 'OK',
    dot: 'bg-go',
    text: 'text-go-dark',
    bg: 'bg-go-tint',
    Icon: CheckCircle2,
  },
  service_soon: {
    label: 'Service soon',
    short: 'DUE',
    dot: 'bg-signal',
    text: 'text-asphalt',
    bg: 'bg-signal-tint',
    Icon: Wrench,
  },
  issue: {
    label: 'Needs fix',
    short: 'FIX',
    dot: 'bg-lplate',
    text: 'text-lplate-dark',
    bg: 'bg-lplate-tint',
    Icon: AlertTriangle,
  },
};

/**
 * Indian MH-12/MH-14 number-plate styled badge with vehicle health light + text status.
 */
export function NumberPlate({ plate, health = 'good', showHealthLabel = true, size = 'md', className = '' }) {
  const h = HEALTH_MAP[health] || HEALTH_MAP.good;
  const Icon = h.Icon;

  const sizeClasses =
    size === 'sm'
      ? { wrap: 'text-[11px]', ind: 'px-1 text-[7px]', num: 'px-2 py-0.5 tracking-wide' }
      : { wrap: 'text-xs sm:text-sm', ind: 'px-1.5 text-[8px]', num: 'px-2.5 py-1 tracking-wider' };

  return (
    <div className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}>
      <span
        className={`inline-flex items-stretch overflow-hidden rounded-md border-2 border-asphalt bg-white font-display font-extrabold text-asphalt shadow-[0_2px_0_#1F2328] ${sizeClasses.wrap}`}
        aria-label={`Registration number ${plate}`}
      >
        <span
          className={`flex flex-col items-center justify-center bg-[#1D4ED8] font-bold leading-none text-white ${sizeClasses.ind}`}
          aria-hidden="true"
        >
          <span className="mb-0.5 h-1.5 w-1.5 rounded-full border border-white/80" />
          <span>IND</span>
        </span>
        <span className={`whitespace-nowrap leading-none ${sizeClasses.num}`}>{plate}</span>
      </span>

      {showHealthLabel ? (
        <span
          className={`inline-flex items-center gap-1 rounded-full border border-asphalt/15 px-2 py-0.5 text-[11px] font-bold ${h.bg} ${h.text}`}
          title={`Vehicle status: ${h.label}`}
        >
          <span className={`h-2 w-2 rounded-full border border-asphalt/30 ${h.dot}`} aria-hidden="true" />
          <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{h.label}</span>
        </span>
      ) : (
        <span
          className={`inline-flex h-3 w-3 rounded-full border-2 border-asphalt ${h.dot}`}
          title={`Vehicle status: ${h.label}`}
          aria-label={`Vehicle status: ${h.label}`}
        />
      )}
    </div>
  );
}
