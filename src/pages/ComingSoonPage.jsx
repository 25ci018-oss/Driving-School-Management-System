import { Link } from 'react-router-dom';
import { Calendar, Compass, Construction } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RoadSignAlert } from '../components/ui';

export function ComingSoonPage({ title, roleNote, phaseLabel = 'Next Build Step' }) {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="road-card bg-white p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-asphalt bg-signal">
            <Construction className="h-6 w-6 text-asphalt" aria-hidden="true" />
          </div>
          <div>
            <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
              {phaseLabel}
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-black text-asphalt">{title}</h1>
            <p className="mt-1 text-sm text-muted">
              {roleNote ||
                'This screen is queued for the next role-by-role build step after you review the theme, layout, Learner Home, and Scheduler.'}
            </p>
          </div>
        </div>

        <RoadSignAlert variant="info" title="Ready to review right now" className="mt-5">
          Check out the winding SVG road on <strong>Learner Home</strong> and the live road-lane{' '}
          <strong>Scheduler</strong> (6 AM – 8 PM, MH-12/14 number plates, conflict warnings, and
          3-hour cancellation rule).
        </RoadSignAlert>

        <div className="mt-5 flex flex-wrap gap-2.5">
          {(user?.role === 'learner' || user?.role === 'owner' || user?.role === 'office') && (
            <Link
              to={user?.role === 'learner' ? '/learner/schedule' : '/office/schedule'}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-4 py-2.5 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328] hover:bg-signal/90"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Open Scheduler
            </Link>
          )}
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-white px-4 py-2.5 font-display text-sm font-extrabold text-asphalt hover:bg-paper-warm"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Switch Demo Role
          </Link>
        </div>
      </div>
    </div>
  );
}
