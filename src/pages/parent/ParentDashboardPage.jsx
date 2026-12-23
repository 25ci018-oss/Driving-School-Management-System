import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, IndianRupee, ShieldCheck } from 'lucide-react';
import { getLearnerDashboard } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { formatDateReadable, formatINR, formatTime12h } from '../../utils/format';
import { ErrorSignState, LoadingRoad, NumberPlate } from '../../components/ui';
import { WindingRoadMap } from '../../components/learner/WindingRoadMap';

export function ParentDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStage, setSelectedStage] = useState('lessons');

  useEffect(() => {
    (async () => {
      try {
        const res = await getLearnerDashboard(user?.childLearnerId || 'lrn-1');
        setData(res);
        setSelectedStage(res.learner.currentStage);
      } catch (err) {
        setError(err.message || "Could not load child's progress.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.childLearnerId]);

  if (loading) return <LoadingRoad label="Loading your child's driving progress..." />;
  if (error) return <ErrorSignState message={error} />;

  const { learner, nextLesson } = data;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 rounded bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            <Eye className="h-3 w-3" /> Parent View Only
          </span>
          <h1 className="mt-1 font-display text-2xl font-black text-asphalt sm:text-3xl">
            {learner.name}’s Progress
          </h1>
          <p className="text-sm text-muted">
            {learner.lessonsCompleted} of {learner.lessonsTotal} lessons done • {learner.rtoBranch}
          </p>
        </div>

        <Link
          to="/parent/payments"
          className="inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-white px-4 py-2.5 font-display text-sm font-black text-asphalt hover:bg-signal"
        >
          <IndianRupee className="h-4 w-4" />
          View Payments ({learner.feesDue > 0 ? `${formatINR(learner.feesDue)} due` : 'Paid'})
        </Link>
      </div>

      {/* Reuse Winding SVG Road */}
      <WindingRoadMap
        currentStage={learner.currentStage}
        selectedStage={selectedStage}
        onSelectStage={setSelectedStage}
        vehicleType={learner.vehicleType}
        milestoneData={learner.milestones}
      />

      <div className="grid gap-4 md:grid-cols-2">
        {/* Skill Summary */}
        <section className="road-card bg-white p-4">
          <h2 className="flex items-center gap-1.5 font-display text-sm font-black uppercase tracking-wider text-asphalt">
            <ShieldCheck className="h-4 w-4 text-go" /> Instructor Skill Ratings
          </h2>
          <div className="mt-3 space-y-2.5">
            {Object.entries(learner.skills || {}).map(([skill, val]) => (
              <div key={skill}>
                <div className="flex justify-between text-xs font-bold capitalize">
                  <span>{skill}</span>
                  <span>{val}%</span>
                </div>
                <div className="mt-1 h-2.5 rounded-full border border-asphalt/30 bg-paper-warm">
                  <div
                    className={`h-full rounded-full ${
                      val >= 80 ? 'bg-go' : val >= 55 ? 'bg-signal' : 'bg-lplate'
                    }`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Next Lesson (View Only) */}
        <section className="road-card bg-white p-4">
          <h2 className="font-display text-sm font-black uppercase tracking-wider text-asphalt">
            Next Scheduled Lesson
          </h2>
          {nextLesson ? (
            <div className="mt-3 space-y-2.5">
              <p className="font-display text-2xl font-black text-asphalt">
                {formatTime12h(nextLesson.startTime)}
              </p>
              <p className="text-sm font-bold text-muted">
                {formatDateReadable(nextLesson.date)} • Instructor:{' '}
                <strong className="text-asphalt">{nextLesson.instructor?.name}</strong>
              </p>
              {nextLesson.vehicle && (
                <NumberPlate plate={nextLesson.vehicle.plate} health={nextLesson.vehicle.health} size="sm" />
              )}
              <p className="rounded-lg bg-paper-warm px-3 py-2 text-xs text-muted">
                Pick-up area: <strong className="text-asphalt">{nextLesson.pickupArea}</strong>.
                Contact the office to reschedule.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">No upcoming lessons booked right now.</p>
          )}
        </section>
      </div>
    </div>
  );
}
