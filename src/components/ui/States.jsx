import { Compass, RefreshCw } from 'lucide-react';
import { RoadSignAlert } from './RoadSignAlert';

export function LoadingRoad({ label = 'Loading the road ahead...' }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-paper-line bg-white/80 px-6 py-12 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="relative h-3 w-36 overflow-hidden rounded-full bg-asphalt">
        <div className="road-dash-x absolute inset-y-1 left-0 right-0 animate-now-pulse" />
      </div>
      <p className="font-display text-sm font-bold text-asphalt">{label}</p>
    </div>
  );
}

export function EmptyRoadState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-paper-line bg-paper-warm/70 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-asphalt bg-signal">
        <Compass className="h-6 w-6 text-asphalt" aria-hidden="true" />
      </div>
      <h3 className="mt-1 font-display text-base font-extrabold text-asphalt">{title}</h3>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorSignState({ message, onRetry }) {
  return (
    <RoadSignAlert
      variant="danger"
      title="Could not load data"
      action={
        onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-asphalt bg-white px-3 py-1.5 font-display text-xs font-extrabold text-asphalt hover:bg-signal"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Try again
          </button>
        )
      }
    >
      {message || 'Something went wrong. Please check your connection and try again.'}
    </RoadSignAlert>
  );
}
