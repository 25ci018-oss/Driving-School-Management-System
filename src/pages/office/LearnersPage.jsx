import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Search, UserCheck } from 'lucide-react';
import { getAllLearners } from '../../api';
import { getCourseById } from '../../utils/constants';
import { formatINR } from '../../utils/format';
import {
  EmptyRoadState,
  ErrorSignState,
  LoadingRoad,
  ModalSheet,
} from '../../components/ui';

export function LearnersPage() {
  const [learners, setLearners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'due' | 'woman'
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAllLearners();
      setLearners(data);
    } catch (err) {
      setError(err.message || 'Could not load learners.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return learners.filter((l) => {
      const matchesQ =
        !query.trim() ||
        l.name.toLowerCase().includes(query.toLowerCase()) ||
        l.area.toLowerCase().includes(query.toLowerCase()) ||
        l.phone.includes(query);
      if (!matchesQ) return false;
      if (filter === 'due') return l.feesDue > 0;
      if (filter === 'woman') return l.womanInstructorOnly;
      return true;
    });
  }, [learners, query, filter]);

  if (loading) return <LoadingRoad label="Loading learner records..." />;
  if (error) return <ErrorSignState message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            Directory & History
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            Learners ({learners.length})
          </h1>
        </div>
        <Link
          to="/office/enroll"
          className="rounded-xl border-2 border-asphalt bg-signal px-4 py-2 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328]"
        >
          + Enroll Learner
        </Link>
      </div>

      {/* Search + Chips */}
      <div className="road-card flex flex-col gap-3 bg-white p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, area, or phone..."
            className="w-full rounded-lg border-2 border-asphalt bg-paper py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'due', label: 'Fees Due' },
            { id: 'woman', label: 'Woman Inst.' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-lg border-2 px-3 py-1.5 font-display text-xs font-black ${
                filter === f.id
                  ? 'border-asphalt bg-signal text-asphalt'
                  : 'border-paper-line bg-white text-asphalt'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyRoadState
          title="No matching learners"
          description="Try another name, phone, or clear the filter."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((l) => {
            const c = getCourseById(l.courseId);
            const pct = l.lessonsTotal > 0 ? Math.round((l.lessonsCompleted / l.lessonsTotal) * 100) : 0;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelected(l)}
                className="road-card bg-white p-4 text-left hover:bg-signal-tint/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-base font-black text-asphalt">{l.name}</p>
                    <p className="text-xs font-bold text-muted">
                      {l.area} • {l.phone}
                    </p>
                  </div>
                  <span
                    className={`rounded-md px-2 py-0.5 font-display text-[11px] font-black ${
                      l.feesDue > 0 ? 'bg-lplate-tint text-lplate-dark' : 'bg-go-tint text-go-dark'
                    }`}
                  >
                    {l.feesDue > 0 ? `Due ${formatINR(l.feesDue)}` : 'Paid'}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs font-bold">
                  <span>{c.name}</span>
                  <span>
                    {l.lessonsCompleted}/{l.lessonsTotal} lessons ({pct}%)
                  </span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full border border-asphalt bg-paper-warm">
                  <div className="h-full bg-go" style={{ width: `${pct}%` }} />
                </div>

                <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-bold text-muted">
                  <span className="rounded bg-paper-warm px-1.5 py-0.5 text-asphalt uppercase">
                    Stage: {l.currentStage.replace('_', ' ')}
                  </span>
                  {l.womanInstructorOnly && (
                    <span className="inline-flex items-center gap-1 rounded bg-go-tint px-1.5 py-0.5 text-go-dark">
                      <UserCheck className="h-3 w-3" /> Woman Inst.
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Learner History Modal */}
      <ModalSheet
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={`${selected?.area || ''} • ${selected?.rtoBranch || ''}`}
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-paper-line bg-paper-warm p-2.5">
                <p className="text-[10px] font-bold uppercase text-muted">Lessons</p>
                <p className="font-display text-lg font-black">
                  {selected.lessonsCompleted}/{selected.lessonsTotal}
                </p>
              </div>
              <div className="rounded-xl border border-paper-line bg-paper-warm p-2.5">
                <p className="text-[10px] font-bold uppercase text-muted">Paid</p>
                <p className="font-display text-lg font-black text-go-dark">
                  {formatINR(selected.feesPaid)}
                </p>
              </div>
              <div className="rounded-xl border border-paper-line bg-paper-warm p-2.5">
                <p className="text-[10px] font-bold uppercase text-muted">Due</p>
                <p className="font-display text-lg font-black text-lplate-dark">
                  {formatINR(selected.feesDue)}
                </p>
              </div>
            </div>

            {selected.skills && (
              <div>
                <p className="font-display text-xs font-black uppercase text-asphalt">
                  Latest Skill Ratings
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs font-bold">
                  {Object.entries(selected.skills).map(([k, val]) => (
                    <div key={k} className="rounded-lg border border-paper-line p-2">
                      <div className="flex justify-between capitalize">
                        <span>{k}</span>
                        <span>{val}%</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-paper-warm">
                        <div className="h-full rounded-full bg-asphalt" style={{ width: `${val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Link
                to="/office/schedule"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-asphalt bg-signal px-4 py-2.5 font-display text-xs font-black text-asphalt"
              >
                <Calendar className="h-4 w-4" /> Book Next Slot
              </Link>
              <Link
                to="/office/fees"
                className="flex flex-1 items-center justify-center rounded-xl border-2 border-asphalt bg-white px-4 py-2.5 font-display text-xs font-black text-asphalt"
              >
                Open Fees
              </Link>
            </div>
          </div>
        )}
      </ModalSheet>
    </div>
  );
}
