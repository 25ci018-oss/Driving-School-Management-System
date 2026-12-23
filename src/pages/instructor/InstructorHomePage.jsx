import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  CheckCircle2,
  Gauge,
  Home as HomeIcon,
  PlayCircle,
} from 'lucide-react';
import { getInstructorToday, reportBreakdown, setLessonStatus } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { PUNE_AREAS } from '../../utils/constants';
import { formatDuration, formatTime12h } from '../../utils/format';
import {
  ErrorSignState,
  LoadingRoad,
  ModalSheet,
  NumberPlate,
  RoadSignAlert,
  StatusBadge,
} from '../../components/ui';

export function InstructorHomePage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Breakdown modal state
  const [brkOpen, setBrkOpen] = useState(false);
  const [brkVehicleId, setBrkVehicleId] = useState('veh-1');
  const [brkIssue, setBrkIssue] = useState('Flat tyre / puncture');
  const [brkLocation, setBrkLocation] = useState('Kothrud');
  const [brkSubmitting, setBrkSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getInstructorToday(user?.instructorId || 'inst-1');
      setData(res);
      if (res.vehicles[0]) setBrkVehicleId(res.vehicles[0].id);
    } catch (err) {
      setError(err.message || "Could not load today's lessons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.instructorId]);

  const handleStatus = async (lessonId, nextStatus, learnerName) => {
    await setLessonStatus(lessonId, nextStatus);
    setToast({
      variant: 'success',
      title: nextStatus === 'completed' ? 'Lesson completed' : 'Lesson started',
      message: `${learnerName} marked as ${nextStatus === 'completed' ? 'Done' : 'On road'}.`,
    });
    load();
  };

  const handleReportBreakdown = async (e) => {
    e.preventDefault();
    setBrkSubmitting(true);
    try {
      const alert = await reportBreakdown({
        vehicleId: brkVehicleId,
        instructorName: data?.instructor?.name || user?.name || 'Instructor',
        issue: brkIssue,
        location: brkLocation,
      });
      setBrkOpen(false);
      setToast({
        variant: 'danger',
        title: 'Breakdown Alert Sent to Office',
        message: `${alert.plate} flagged (${alert.issue}) at ${alert.location}. Office can reassign lessons now.`,
      });
    } finally {
      setBrkSubmitting(false);
    }
  };

  if (loading) return <LoadingRoad label="Loading today's route..." />;
  if (error) return <ErrorSignState message={error} onRetry={load} />;

  return (
    <div className="space-y-4">
      {/* Top Bar with Big Red Breakdown Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-block rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            Instructor Route • Today
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            {data.instructor.name}
          </h1>
          <p className="text-sm text-muted">
            {data.lessons.length} lessons scheduled today • {data.instructor.areas.join(', ')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setBrkOpen(true)}
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border-[3px] border-asphalt bg-lplate px-5 py-3 font-display text-sm font-black uppercase tracking-wide text-white shadow-[0_3px_0_#1F2328] active:translate-y-0.5"
        >
          <AlertOctagon className="h-5 w-5" aria-hidden="true" />
          Breakdown Button
        </button>
      </div>

      {toast && (
        <RoadSignAlert
          variant={toast.variant}
          title={toast.title}
          onDismiss={() => setToast(null)}
        >
          {toast.message}
        </RoadSignAlert>
      )}

      {/* Today's Lessons List */}
      <div className="space-y-3">
        {data.lessons.map((les) => (
          <div key={les.id} className="road-card bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-xl font-black text-asphalt">
                    {formatTime12h(les.startTime)}
                  </span>
                  <StatusBadge status={les.status} />
                </div>
                <p className="mt-0.5 font-display text-base font-extrabold text-asphalt">
                  {les.learnerName}{' '}
                  <span className="text-xs font-bold text-muted">
                    • Lesson {les.lessonNumber}/{les.totalLessons} ({formatDuration(les.durationMin)})
                  </span>
                </p>
              </div>
              {les.vehicle && (
                <NumberPlate plate={les.vehicle.plate} health={les.vehicle.health} size="sm" />
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-bold text-asphalt">
              {les.homePickup && (
                <span className="inline-flex items-center gap-1 rounded-md bg-signal-tint px-2 py-1">
                  <HomeIcon className="h-3.5 w-3.5 text-lplate" />
                  Pick-up: {les.pickupArea}
                </span>
              )}
              {les.note && (
                <span className="rounded-md bg-paper-warm px-2 py-1 text-muted">{les.note}</span>
              )}
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2 border-t border-paper-line pt-3">
              {les.status === 'scheduled' && (
                <button
                  type="button"
                  onClick={() => handleStatus(les.id, 'in_progress', les.learnerName)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-asphalt bg-signal px-4 font-display text-xs font-black text-asphalt"
                >
                  <PlayCircle className="h-4 w-4" /> Start Lesson
                </button>
              )}
              {les.status === 'in_progress' && (
                <button
                  type="button"
                  onClick={() => handleStatus(les.id, 'completed', les.learnerName)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-asphalt bg-go px-4 font-display text-xs font-black text-white"
                >
                  <CheckCircle2 className="h-4 w-4" /> Mark Done
                </button>
              )}
              <Link
                to={`/instructor/notes?learner=${encodeURIComponent(les.learnerName)}&learnerId=${les.learnerId}&lessonId=${les.id}`}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-asphalt bg-white px-4 font-display text-xs font-black text-asphalt hover:bg-paper-warm"
              >
                <Gauge className="h-4 w-4" /> Rate Skills
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Breakdown Alert Modal */}
      <ModalSheet
        open={brkOpen}
        onClose={() => setBrkOpen(false)}
        title="Report Vehicle Breakdown"
        subtitle="Alerts the Pune office desk & flags the vehicle red immediately"
      >
        <form onSubmit={handleReportBreakdown} className="space-y-4">
          <RoadSignAlert variant="danger" title="Immediate Office Alert">
            Only use if the vehicle cannot safely continue lessons. Office will see this on the
            Vehicles screen and Owner dashboard.
          </RoadSignAlert>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase">Vehicle</label>
            <select
              value={brkVehicleId}
              onChange={(e) => setBrkVehicleId(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold"
            >
              {data.vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.plate} — {v.model}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase">What happened?</label>
            <select
              value={brkIssue}
              onChange={(e) => setBrkIssue(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold"
            >
              <option>Flat tyre / puncture</option>
              <option>Clutch cable issue</option>
              <option>Battery dead / won’t start</option>
              <option>Brake / dual-control issue</option>
              <option>Mirror / body damage</option>
              <option>Overheating</option>
            </select>
          </div>
          <div>
            <label className="block font-display text-xs font-extrabold uppercase">Current Area</label>
            <select
              value={brkLocation}
              onChange={(e) => setBrkLocation(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold"
            >
              {PUNE_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={brkSubmitting}
            className="w-full rounded-xl border-[3px] border-asphalt bg-lplate py-3.5 font-display text-sm font-black uppercase text-white shadow-[0_3px_0_#1F2328]"
          >
            {brkSubmitting ? 'Sending Alert...' : 'Send Breakdown Alert Now'}
          </button>
        </form>
      </ModalSheet>
    </div>
  );
}
