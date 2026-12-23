import { CheckCircle2, Clock, PlayCircle, XCircle } from 'lucide-react';

const STATUS_CONFIG = {
  completed: {
    label: 'Done',
    classes: 'bg-go-tint text-go-dark border-go/40',
    Icon: CheckCircle2,
  },
  in_progress: {
    label: 'On road',
    classes: 'bg-signal-tint text-asphalt border-asphalt/30',
    Icon: PlayCircle,
  },
  scheduled: {
    label: 'Booked',
    classes: 'bg-paper-warm text-asphalt border-paper-line',
    Icon: Clock,
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-lplate-tint text-lplate-dark border-lplate/40',
    Icon: XCircle,
  },
};

export function StatusBadge({ status, labelOverride, className = '' }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.scheduled;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold leading-tight ${cfg.classes} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{labelOverride || cfg.label}</span>
    </span>
  );
}
