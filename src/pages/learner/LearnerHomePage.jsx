import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Home as HomeIcon,
  IndianRupee,
  MapPin,
  Receipt,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { getLearnerDashboard } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { getCourseById, ROAD_MILESTONES } from '../../utils/constants';
import {
  formatCountdown,
  formatDateReadable,
  formatDuration,
  formatINR,
  formatTime12h,
  getMinutesUntilLesson,
  isWithinPenaltyWindow,
} from '../../utils/format';
import {
  ErrorSignState,
  LoadingRoad,
  NumberPlate,
  RoadSignAlert,
  StatusBadge,
} from '../../components/ui';
import { WindingRoadMap } from '../../components/learner/WindingRoadMap';

export function LearnerHomePage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStage, setSelectedStage] = useState(null);
  const detailRef = useRef(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getLearnerDashboard(user?.learnerId || 'lrn-1');
      setData(res);
      setSelectedStage((prev) => prev || res.learner.currentStage);
    } catch (err) {
      setError(err.message || 'Could not load your driving journey.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.learnerId]);

  const handleSelectStage = (stageKey) => {
    setSelectedStage(stageKey);
    // On small screens, gently bring the milestone details card into view
    if (window.innerWidth < 768 && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  if (loading) return <LoadingRoad label="Loading your Road to Licence..." />;
  if (error) return <ErrorSignState message={error} onRetry={loadData} />;
  if (!data) return null;

  const { learner, instructor, nextLesson } = data;
  const course = getCourseById(learner.courseId);
  const lessonsRemaining = Math.max(0, learner.lessonsTotal - learner.lessonsCompleted);
  const lessonsPercent =
    learner.lessonsTotal > 0
      ? Math.min(100, Math.round((learner.lessonsCompleted / learner.lessonsTotal) * 100))
      : 0;

  const activeStageKey = selectedStage || learner.currentStage;
  const activeStageMeta = ROAD_MILESTONES.find((m) => m.key === activeStageKey);
  const activeStageDetails = learner.milestones[activeStageKey];
  const currentIdx = ROAD_MILESTONES.findIndex((m) => m.key === learner.currentStage);
  const selectedIdx = ROAD_MILESTONES.findIndex((m) => m.key === activeStageKey);
  const selectedStatus =
    selectedIdx < currentIdx ? 'done' : selectedIdx === currentIdx ? 'current' : 'upcoming';

  const minsUntilNext = nextLesson
    ? getMinutesUntilLesson(nextLesson.date, nextLesson.startTime)
    : null;
  const nextIsInPenaltyWindow = nextLesson
    ? isWithinPenaltyWindow(nextLesson.date, nextLesson.startTime)
    : false;

  return (
    <div className="space-y-5">
      {/* Greeting Header — Clean asymmetric identity strip */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-asphalt bg-asphalt px-2 py-0.5 font-display text-[11px] font-black uppercase tracking-wider text-signal">
              {course.name}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-muted">
              <MapPin className="h-3.5 w-3.5 text-lplate" aria-hidden="true" />
              {learner.rtoBranch}
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-black tracking-tight text-asphalt sm:text-3xl">
            Namaste, {learner.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-muted">
            {learner.womanInstructorOnly
              ? 'Woman instructor preference active • '
              : ''}
            Home pick-up: <strong className="text-asphalt">{learner.area}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/learner/schedule"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-4 py-2.5 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328] hover:bg-signal/90"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Book / Move Lesson
          </Link>
        </div>
      </section>

      {/* Hero Centerpiece: Winding SVG Road with 7 Milestones */}
      <WindingRoadMap
        currentStage={learner.currentStage}
        selectedStage={activeStageKey}
        onSelectStage={handleSelectStage}
        vehicleType={learner.vehicleType}
        milestoneData={learner.milestones}
      />

      {/* Selected Milestone Detail Drawer + Next Lesson Side-by-Side on Desktop */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Selected Milestone Inspector */}
        <section
          ref={detailRef}
          aria-live="polite"
          className="road-card bg-white p-4 sm:p-5 lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-paper-line pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-xs font-black uppercase tracking-wider text-muted">
                  Milestone {selectedIdx + 1} of 7
                </span>
                <StatusBadge
                  status={
                    selectedStatus === 'done'
                      ? 'completed'
                      : selectedStatus === 'current'
                        ? 'in_progress'
                        : 'scheduled'
                  }
                  labelOverride={
                    selectedStatus === 'done'
                      ? 'Done'
                      : selectedStatus === 'current'
                        ? 'Current stage'
                        : 'Coming up'
                  }
                />
              </div>
              <h2 className="mt-1 font-display text-xl font-black text-asphalt">
                {activeStageMeta?.label}
              </h2>
            </div>
            {activeStageDetails?.date && (
              <span className="rounded-lg bg-paper-warm px-2.5 py-1 font-display text-xs font-extrabold text-asphalt">
                {activeStageDetails.date}
              </span>
            )}
          </div>

          <p className="mt-3 text-sm leading-relaxed text-asphalt/90">
            {activeStageDetails?.summary}
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {/* What is Done */}
            <div className="rounded-xl border-2 border-go/30 bg-go-tint/50 p-3.5">
              <h3 className="flex items-center gap-1.5 font-display text-xs font-black uppercase tracking-wider text-go-dark">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                What is done
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm text-asphalt">
                {(activeStageDetails?.doneItems || []).map((item, i) => (
                  <li key={i} className="flex items-start gap-2 leading-snug">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-go"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* What is Next */}
            <div className="rounded-xl border-2 border-asphalt/20 bg-signal-tint/55 p-3.5">
              <h3 className="flex items-center gap-1.5 font-display text-xs font-black uppercase tracking-wider text-asphalt">
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                What is next
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm text-asphalt">
                {(activeStageDetails?.nextItems || []).map((item, i) => (
                  <li key={i} className="flex items-start gap-2 leading-snug">
                    <Circle
                      className="mt-1 h-3 w-3 shrink-0 fill-signal text-asphalt"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/learner/schedule"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-asphalt bg-asphalt px-3.5 py-2 font-display text-xs font-black text-signal hover:bg-asphalt-light"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Schedule a Lesson
            </Link>
            <Link
              to="/learner/mock-test"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-asphalt bg-white px-3.5 py-2 font-display text-xs font-extrabold text-asphalt hover:bg-paper-warm"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Practice Road Signs ({learner.mockTestBest}/{learner.mockTestTotal})
            </Link>
          </div>
        </section>

        {/* Right Column: Upcoming Lesson Pass + Lessons Remaining Strip */}
        <div className="space-y-4 lg:col-span-5">
          {/* Next Lesson Boarding Pass */}
          <section className="road-card overflow-hidden bg-white">
            <div className="flex items-center justify-between bg-asphalt px-4 py-2.5 text-white">
              <span className="font-display text-xs font-black uppercase tracking-wider text-signal">
                Next Lesson
              </span>
              {nextLesson && (
                <span className="text-xs font-bold text-white/85">
                  Lesson {nextLesson.lessonNumber} of {nextLesson.totalLessons}
                </span>
              )}
            </div>

            {nextLesson ? (
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-2xl font-black leading-none text-asphalt">
                      {formatTime12h(nextLesson.startTime)}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-muted">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatDateReadable(nextLesson.date)} • {formatDuration(nextLesson.durationMin)}
                    </p>
                  </div>
                  {minsUntilNext !== null && minsUntilNext > 0 && (
                    <span
                      className={`rounded-lg border px-2 py-1 text-right font-display text-xs font-black ${
                        nextIsInPenaltyWindow
                          ? 'border-asphalt bg-signal text-asphalt'
                          : 'border-go/40 bg-go-tint text-go-dark'
                      }`}
                    >
                      In {formatCountdown(minsUntilNext)}
                    </span>
                  )}
                </div>

                {/* Vehicle Plate & Instructor */}
                <div className="space-y-2 rounded-xl border border-paper-line bg-paper-warm p-3">
                  {nextLesson.vehicle && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-muted">
                        {nextLesson.vehicle.model}
                      </span>
                      <NumberPlate
                        plate={nextLesson.vehicle.plate}
                        health={nextLesson.vehicle.health}
                        size="sm"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-asphalt">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 ring-1 ring-paper-line">
                      <UserCheck className="h-3.5 w-3.5 text-go" aria-hidden="true" />
                      {nextLesson.instructor?.name || instructor.name}
                    </span>
                    {nextLesson.homePickup && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 ring-1 ring-paper-line">
                        <HomeIcon className="h-3.5 w-3.5 text-lplate" aria-hidden="true" />
                        Pick-up: {nextLesson.pickupArea}
                      </span>
                    )}
                  </div>
                </div>

                {/* 3-hour cancellation rule road sign alert */}
                {nextIsInPenaltyWindow ? (
                  <RoadSignAlert variant="warning" title="Less than 3 hours left">
                    Cancelling or moving this lesson now will still use <strong>1 lesson credit</strong>.
                  </RoadSignAlert>
                ) : (
                  <p className="text-xs text-muted">
                    Free reschedule up to <strong>3 hours before</strong> start time. Late cancels
                    still use 1 lesson.
                  </p>
                )}

                <Link
                  to="/learner/schedule"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-asphalt bg-white px-4 py-2.5 font-display text-sm font-black text-asphalt hover:bg-signal"
                >
                  Move or Manage Lesson
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="p-4 text-center">
                <p className="font-display text-sm font-extrabold text-asphalt">
                  No lesson booked yet
                </p>
                <p className="mt-1 text-xs text-muted">
                  Pick any open 6 AM – 8 PM slot with home pick-up.
                </p>
                <Link
                  to="/learner/schedule"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border-2 border-asphalt bg-signal px-4 py-2 font-display text-xs font-black text-asphalt"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Book a Slot
                </Link>
              </div>
            )}
          </section>

          {/* Compact Progress & Balance Strip (NOT generic KPI cards) */}
          <section className="road-card bg-white p-4">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="font-display text-xs font-black uppercase tracking-wider text-muted">
                  Lessons Progress
                </p>
                <p className="font-display text-2xl font-black text-asphalt">
                  {lessonsRemaining} left{' '}
                  <span className="text-sm font-bold text-muted">
                    ({learner.lessonsCompleted}/{learner.lessonsTotal} done)
                  </span>
                </p>
              </div>
              <span className="rounded-md bg-asphalt px-2 py-0.5 font-display text-xs font-black text-signal">
                {lessonsPercent}%
              </span>
            </div>

            {/* Asphalt road-style progress bar */}
            <div
              className="relative mt-2.5 h-4 w-full overflow-hidden rounded-full border-2 border-asphalt bg-paper-warm"
              role="progressbar"
              aria-valuenow={learner.lessonsCompleted}
              aria-valuemin={0}
              aria-valuemax={learner.lessonsTotal}
              aria-label="Lessons completed"
            >
              <div
                className="flex h-full items-center bg-go transition-all"
                style={{ width: `${lessonsPercent}%` }}
              >
                <div className="road-dash-x h-[2px] w-full opacity-90" />
              </div>
            </div>

            {/* Fees & LL Quick Row */}
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 border-t border-paper-line pt-3">
              <Link
                to="/learner/bills"
                className="flex items-center gap-2 rounded-xl border border-paper-line bg-paper-warm p-2.5 hover:border-asphalt"
              >
                <IndianRupee
                  className={`h-4 w-4 shrink-0 ${learner.feesDue > 0 ? 'text-lplate' : 'text-go'}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-muted">
                    {learner.feesDue > 0 ? 'Fee Due' : 'Fees Paid'}
                  </p>
                  <p className="truncate font-display text-sm font-black text-asphalt">
                    {learner.feesDue > 0 ? formatINR(learner.feesDue) : 'All Clear'}
                  </p>
                </div>
              </Link>

              <Link
                to="/learner/mock-test"
                className="flex items-center gap-2 rounded-xl border border-paper-line bg-paper-warm p-2.5 hover:border-asphalt"
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-go" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase text-muted">Mock Test Best</p>
                  <p className="truncate font-display text-sm font-black text-asphalt">
                    {learner.mockTestBest} / {learner.mockTestTotal}
                  </p>
                </div>
              </Link>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-xs text-muted">
              <span>Extra lesson: {formatINR(450)}</span>
              <Link
                to="/learner/bills"
                className="inline-flex items-center gap-1 font-bold text-asphalt underline decoration-signal decoration-2 underline-offset-2"
              >
                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                GST Bills
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
