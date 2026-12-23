import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from 'lucide-react';

/**
 * Alerts shaped like real road signs so drivers recognize urgency immediately.
 * Status is always communicated by shape + icon + text (never color alone).
 */
export function RoadSignAlert({
  variant = 'warning', // 'warning' | 'danger' | 'success' | 'info'
  title,
  children,
  action,
  onDismiss,
  className = '',
}) {
  const config = {
    warning: {
      wrapper: 'bg-signal-tint border-asphalt text-asphalt',
      bar: 'bg-signal',
      badgeLabel: 'CAUTION',
      role: 'alert',
      icon: (
        <svg viewBox="0 0 44 40" className="h-10 w-11 shrink-0" aria-hidden="true">
          <path
            d="M22 3 L41 37 H3 Z"
            fill="#FFC400"
            stroke="#1F2328"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="20" y="13" width="4" height="12" rx="2" fill="#1F2328" />
          <circle cx="22" cy="30" r="2.3" fill="#1F2328" />
        </svg>
      ),
      mobileIcon: AlertTriangle,
    },
    danger: {
      wrapper: 'bg-lplate-tint border-lplate text-asphalt',
      bar: 'bg-lplate',
      badgeLabel: 'STOP',
      role: 'alert',
      icon: (
        <svg viewBox="0 0 44 44" className="h-10 w-10 shrink-0" aria-hidden="true">
          <polygon
            points="13,3 31,3 41,13 41,31 31,41 13,41 3,31 3,13"
            fill="#D7262B"
            stroke="#1F2328"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <polygon
            points="14.5,6 29.5,6 38,14.5 38,29.5 29.5,38 14.5,38 6,29.5 6,14.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
          />
          <text
            x="22"
            y="25.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9.5"
            fontWeight="900"
            fontFamily="Overpass, sans-serif"
          >
            STOP
          </text>
        </svg>
      ),
      mobileIcon: OctagonAlert,
    },
    success: {
      wrapper: 'bg-go-tint border-go text-asphalt',
      bar: 'bg-go',
      badgeLabel: 'CLEAR',
      role: 'status',
      icon: (
        <svg viewBox="0 0 44 44" className="h-10 w-10 shrink-0" aria-hidden="true">
          <circle cx="22" cy="22" r="19" fill="#1E8E5A" stroke="#1F2328" strokeWidth="2.5" />
          <circle cx="22" cy="22" r="15" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
          <path
            d="M14 22.5 L19.5 28 L30.5 16.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ),
      mobileIcon: CheckCircle2,
    },
    info: {
      wrapper: 'bg-white border-asphalt text-asphalt',
      bar: 'bg-asphalt',
      badgeLabel: 'INFO',
      role: 'status',
      icon: (
        <svg viewBox="0 0 44 44" className="h-10 w-10 shrink-0" aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="36"
            height="36"
            rx="8"
            fill="#1F2328"
            stroke="#FFC400"
            strokeWidth="2.5"
          />
          <circle cx="22" cy="14.5" r="2.8" fill="#FFC400" />
          <rect x="19.6" y="20" width="4.8" height="12.5" rx="2.4" fill="#FFFFFF" />
        </svg>
      ),
      mobileIcon: Info,
    },
  };

  const c = config[variant] || config.info;

  return (
    <div
      role={c.role}
      className={`relative flex items-start gap-3 overflow-hidden rounded-xl border-2 p-3.5 shadow-[0_2px_0_#1F2328] ${c.wrapper} ${className}`}
    >
      <div className="mt-0.5 shrink-0">{c.icon}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-block rounded px-1.5 py-0.5 font-display text-[10px] font-black tracking-wider ${
              variant === 'warning'
                ? 'bg-asphalt text-signal'
                : variant === 'danger'
                  ? 'bg-lplate text-white'
                  : variant === 'success'
                    ? 'bg-go text-white'
                    : 'bg-asphalt text-white'
            }`}
          >
            {c.badgeLabel}
          </span>
          {title && <p className="font-display text-sm font-extrabold leading-snug">{title}</p>}
        </div>
        {children && <div className="mt-1 text-sm leading-relaxed text-asphalt/90">{children}</div>}
        {action && <div className="mt-2.5">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="rounded-lg p-1 text-asphalt/70 hover:bg-asphalt/10 hover:text-asphalt"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
