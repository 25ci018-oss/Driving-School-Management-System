import { useEffect, useMemo, useState } from 'react';
import {
  Bike,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home as HomeIcon,
  Plus,
  RotateCcw,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  DAY_END_MIN,
  DAY_START_MIN,
  getScheduleData,
  IS_MOCK_MODE,
} from '../api';
import { resetMockLessons } from '../api/mockData';
import { useAuth } from '../context/AuthContext';
import {
  addDaysISO,
  formatDateFull,
  formatDateReadable,
  formatDuration,
  formatTime12h,
  getNowMinutesIST,
  getTodayIST,
  isWithinPenaltyWindow,
  minutesToTime,
  timeToMinutes,
} from '../utils/format';
import {
  EmptyRoadState,
  ErrorSignState,
  LoadingRoad,
  NumberPlate,
  RoadSignAlert,
  StatusBadge,
} from '../components/ui';
import { LessonModal } from '../components/schedule/LessonModal';

const HOURS = Array.from({ length: 15 }, (_, i) => 6 + i); // 6 AM .. 8 PM (20:00)
const TOTAL_DAY_MIN = DAY_END_MIN - DAY_START_MIN; // 840 minutes
const PX_PER_HOUR = 84; // comfortable horizontal space per hour on desktop
const TIMELINE_WIDTH = (TOTAL_DAY_MIN / 60) * PX_PER_HOUR;

export function SchedulePage({ learnerMode = false }) {
  const { user } = useAuth();
  const isLearnerView = learnerMode || user?.role === 'learner';

  const [date, setDate] = useState(getTodayIST());
  const [laneMode, setLaneMode] = useState('vehicles'); // 'vehicles' | 'instructors'
  const [vehicleFilter, setVehicleFilter] = useState('all'); // 'all' | 'car' | 'two-wheeler'
  const [womanOnly, setWomanOnly] = useState(false);

  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const [nowMin, setNowMin] = useState(getNowMinutesIST());

  // Booking / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('book');
  const [activeLesson, setActiveLesson] = useState(null);
  const [modalDefaults, setModalDefaults] = useState({});

  const loadSchedule = async (targetDate = date) => {
    setLoading(true);
    setError('');
    try {
      const data = await getScheduleData(targetDate);
      setSchedule(data);
    } catch (err) {
      setError(err.message || 'Could not load the schedule.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchedule(date);
  }, [date]);

  // Keep live NOW line accurate every 30s
  useEffect(() => {
    const id = setInterval(() => setNowMin(getNowMinutesIST()), 30000);
    return () => clearInterval(id);
  }, []);

  const isToday = date === getTodayIST();
  const showNowLine = isToday && nowMin >= DAY_START_MIN && nowMin <= DAY_END_MIN;
  const nowOffsetPx = ((nowMin - DAY_START_MIN) / 60) * PX_PER_HOUR;

  const showToast = (message, variant = 'success') => {
    setToast({ message, variant });
  };

  const handleOpenBook = (defaults = {}) => {
    setModalMode('book');
    setActiveLesson(null);
    setModalDefaults({
      womanInstructorOnly: womanOnly,
      ...defaults,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (lesson) => {
    setModalMode('edit');
    setActiveLesson(lesson);
    setModalDefaults({});
    setModalOpen(true);
  };

  const handleResetDemo = () => {
    resetMockLessons();
    loadSchedule(date);
    showToast('Sample schedule restored for today.', 'info');
  };

  // Filtered road lanes (vehicles or instructors)
  const lanes = useMemo(() => {
    if (!schedule) return [];
    if (laneMode === 'vehicles') {
      return schedule.vehicles
        .filter((v) => vehicleFilter === 'all' || v.type === vehicleFilter)
        .filter((v) => {
          if (!womanOnly) return true;
          const assigned = schedule.instructors.find((i) => i.id === v.assignedInstructorId);
          return assigned?.gender === 'female';
        })
        .map((v) => ({
          id: v.id,
          type: 'vehicle',
          vehicle: v,
          instructor: schedule.instructors.find((i) => i.id === v.assignedInstructorId),
          title: v.model,
          subtitle: v.type === 'two-wheeler' ? 'Scooter' : 'Dual-control car',
        }));
    }

    return schedule.instructors
      .filter((i) => !womanOnly || i.gender === 'female')
      .filter(
        (i) => vehicleFilter === 'all' || i.specialties.includes(vehicleFilter)
      )
      .map((i) => ({
        id: i.id,
        type: 'instructor',
        instructor: i,
        title: i.name,
        subtitle: i.gender === 'female' ? 'Woman instructor' : 'Instructor',
      }));
  }, [schedule, laneMode, vehicleFilter, womanOnly]);

  // Visible lessons matching filters
  const filteredLessons = useMemo(() => {
    if (!schedule) return [];
    return schedule.lessons
      .filter((l) => {
        const veh = schedule.vehicles.find((v) => v.id === l.vehicleId);
        const inst = schedule.instructors.find((i) => i.id === l.instructorId);
        if (vehicleFilter !== 'all' && veh?.type !== vehicleFilter) return false;
        if (womanOnly && inst?.gender !== 'female') return false;
        return true;
      })
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
  }, [schedule, vehicleFilter, womanOnly]);

  const myNextLesson = useMemo(() => {
    if (!isLearnerView || !schedule) return null;
    return filteredLessons.find(
      (l) => l.learnerId === (user?.learnerId || 'lrn-1') && l.status !== 'completed'
    );
  }, [isLearnerView, schedule, filteredLessons, user?.learnerId]);

  const getBlockClasses = (lesson) => {
    const isMine = isLearnerView && lesson.learnerId === (user?.learnerId || 'lrn-1');
    if (isMine) {
      return 'bg-signal border-asphalt text-asphalt shadow-[0_3px_0_#1F2328] ring-2 ring-lplate';
    }
    if (lesson.status === 'completed') {
      return 'bg-go-tint border-go text-asphalt hover:bg-go-tint/80';
    }
    if (lesson.status === 'in_progress') {
      return 'bg-asphalt border-asphalt text-white shadow-[0_3px_0_#FFC400]';
    }
    return 'bg-white border-asphalt text-asphalt shadow-[0_2px_0_#1F2328] hover:bg-signal-tint';
  };

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1 rounded-md bg-asphalt px-2 py-0.5 font-display text-[10px] font-black uppercase tracking-wider text-signal">
            6 AM – 8 PM IST • Pune
          </span>
          <h1 className="mt-1 font-display text-2xl font-black tracking-tight text-asphalt sm:text-3xl">
            {isLearnerView ? 'Book or Move Lessons' : 'Road-Lane Scheduler'}
          </h1>
          <p className="text-sm text-muted">
            {isLearnerView
              ? 'Tap any open slot to book. Cancelling under 3 hours before still uses the lesson.'
              : 'Each car, scooter, and instructor is a lane. Tap a block to move or cancel.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {IS_MOCK_MODE && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-paper-line bg-white px-3 py-2 text-xs font-bold text-muted hover:border-asphalt hover:text-asphalt"
              title="Restore initial sample lessons for today"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Demo
            </button>
          )}
          <button
            type="button"
            onClick={() => handleOpenBook()}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-asphalt bg-signal px-4 py-2.5 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328] hover:bg-signal/90"
          >
            <Plus className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
            Book Lesson
          </button>
        </div>
      </section>

      {/* Road Sign Toast Feedback */}
      {toast && (
        <RoadSignAlert
          variant={toast.variant}
          title={toast.variant === 'warning' ? 'Saved with 3-hour notice' : 'Schedule updated'}
          onDismiss={() => setToast(null)}
        >
          {toast.message}
        </RoadSignAlert>
      )}

      {/* Learner 3-hour warning ribbon when they have an upcoming lesson inside window */}
      {isLearnerView &&
        myNextLesson &&
        isWithinPenaltyWindow(myNextLesson.date, myNextLesson.startTime) && (
          <RoadSignAlert
            variant="warning"
            title="Upcoming lesson is less than 3 hours away"
            action={
              <button
                type="button"
                onClick={() => handleOpenEdit(myNextLesson)}
                className="rounded-lg border-2 border-asphalt bg-white px-3 py-1 font-display text-xs font-black text-asphalt hover:bg-signal"
              >
                Manage {formatTime12h(myNextLesson.startTime)} lesson
              </button>
            }
          >
            Cancelling or moving less than <strong>3 hours before</strong>{' '}
            {formatTime12h(myNextLesson.startTime)} still uses 1 lesson credit.
          </RoadSignAlert>
        )}

      {/* Toolbar: Date Switcher + Lane Toggle + Filters */}
      <section className="road-card flex flex-col gap-3 bg-white p-3 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Date Navigator */}
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <button
            type="button"
            onClick={() => setDate(addDaysISO(date, -1))}
            aria-label="Previous day"
            className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-asphalt bg-paper hover:bg-signal"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-[160px] text-center">
            <p className="font-display text-sm font-black text-asphalt">
              {isToday ? `Today • ${formatDateReadable(date)}` : formatDateReadable(date)}
            </p>
            <p className="text-[11px] font-bold text-muted">{formatDateFull(date)}</p>
          </div>
          <button
            type="button"
            onClick={() => setDate(addDaysISO(date, 1))}
            aria-label="Next day"
            className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-asphalt bg-paper hover:bg-signal"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          {!isToday && (
            <button
              type="button"
              onClick={() => setDate(getTodayIST())}
              className="rounded-lg border-2 border-asphalt bg-asphalt px-2.5 py-2 font-display text-xs font-black text-signal"
            >
              Today
            </button>
          )}
        </div>

        {/* Lane Mode & Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Lanes Toggle (Desktop primary) */}
          <div
            className="hidden rounded-lg border-2 border-asphalt bg-paper-warm p-0.5 md:inline-flex"
            role="group"
            aria-label="Choose road lane grouping"
          >
            <button
              type="button"
              onClick={() => setLaneMode('vehicles')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-display text-xs font-black ${
                laneMode === 'vehicles' ? 'bg-asphalt text-signal' : 'text-asphalt hover:bg-white'
              }`}
            >
              <Car className="h-3.5 w-3.5" aria-hidden="true" />
              Vehicles
            </button>
            <button
              type="button"
              onClick={() => setLaneMode('instructors')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-display text-xs font-black ${
                laneMode === 'instructors' ? 'bg-asphalt text-signal' : 'text-asphalt hover:bg-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Instructors
            </button>
          </div>

          {/* Vehicle Type Chips */}
          <button
            type="button"
            onClick={() => setVehicleFilter(vehicleFilter === 'car' ? 'all' : 'car')}
            aria-pressed={vehicleFilter === 'car'}
            className={`inline-flex items-center gap-1 rounded-lg border-2 px-2.5 py-1.5 font-display text-xs font-black ${
              vehicleFilter === 'car'
                ? 'border-asphalt bg-signal text-asphalt'
                : 'border-paper-line bg-white text-asphalt hover:border-asphalt'
            }`}
          >
            <Car className="h-3.5 w-3.5" aria-hidden="true" />
            Cars
          </button>

          <button
            type="button"
            onClick={() =>
              setVehicleFilter(vehicleFilter === 'two-wheeler' ? 'all' : 'two-wheeler')
            }
            aria-pressed={vehicleFilter === 'two-wheeler'}
            className={`inline-flex items-center gap-1 rounded-lg border-2 px-2.5 py-1.5 font-display text-xs font-black ${
              vehicleFilter === 'two-wheeler'
                ? 'border-asphalt bg-signal text-asphalt'
                : 'border-paper-line bg-white text-asphalt hover:border-asphalt'
            }`}
          >
            <Bike className="h-3.5 w-3.5" aria-hidden="true" />
            Scooters
          </button>

          <button
            type="button"
            onClick={() => setWomanOnly((v) => !v)}
            aria-pressed={womanOnly}
            className={`inline-flex items-center gap-1 rounded-lg border-2 px-2.5 py-1.5 font-display text-xs font-black ${
              womanOnly
                ? 'border-asphalt bg-go text-white'
                : 'border-paper-line bg-white text-asphalt hover:border-asphalt'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Woman Instructor
          </button>
        </div>
      </section>

      {/* Main Content */}
      {loading ? (
        <LoadingRoad label="Loading road lanes..." />
      ) : error ? (
        <ErrorSignState message={error} onRetry={() => loadSchedule(date)} />
      ) : lanes.length === 0 ? (
        <EmptyRoadState
          title="No lanes match these filters"
          description="Try clearing the scooter/car or woman instructor filter to view all slots."
          action={
            <button
              type="button"
              onClick={() => {
                setVehicleFilter('all');
                setWomanOnly(false);
              }}
              className="rounded-xl border-2 border-asphalt bg-signal px-4 py-2 font-display text-xs font-black text-asphalt"
            >
              Show All Lanes
            </button>
          }
        />
      ) : (
        <>
          {/* DESKTOP & TABLET: Horizontal Road Lanes Grid */}
          <div className="road-card hidden overflow-hidden bg-white md:block">
            {/* Compact Status Legend + Live NOW clock */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-asphalt bg-asphalt px-4 py-2 text-xs text-white">
              <div className="flex flex-wrap items-center gap-3 font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-go" /> Done
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm border border-signal bg-asphalt" /> On road
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-white" /> Booked
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HomeIcon className="h-3.5 w-3.5 text-signal" aria-hidden="true" /> Home pick-up
                </span>
              </div>
              <div className="flex items-center gap-2 font-display font-black text-signal">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {showNowLine
                  ? `NOW ${formatTime12h(minutesToTime(nowMin))} IST`
                  : `${filteredLessons.length} lessons scheduled`}
              </div>
            </div>

            <div className="lane-scroll overflow-x-auto">
              <div style={{ minWidth: `${220 + TIMELINE_WIDTH}px` }}>
                {/* Hour Ruler */}
                <div className="sticky top-0 z-20 flex border-b-2 border-asphalt bg-paper-warm">
                  <div className="sticky left-0 z-30 flex w-[220px] shrink-0 items-center border-r-2 border-asphalt bg-paper-warm px-3 py-2 font-display text-xs font-black uppercase tracking-wider text-asphalt">
                    {laneMode === 'vehicles' ? 'Vehicle Lane' : 'Instructor Lane'}
                  </div>
                  <div className="relative h-9" style={{ width: `${TIMELINE_WIDTH}px` }}>
                    {HOURS.map((hour, idx) => (
                      <div
                        key={hour}
                        className="absolute bottom-0 top-0 border-l border-paper-line px-1.5 pt-2 font-display text-[11px] font-black text-asphalt/80"
                        style={{
                          left: `${idx * PX_PER_HOUR}px`,
                          width: `${PX_PER_HOUR}px`,
                        }}
                      >
                        {formatTime12h(`${String(hour).padStart(2, '0')}:00`)}
                      </div>
                    ))}
                    {/* NOW pill on header ruler */}
                    {showNowLine && (
                      <div
                        className="absolute bottom-0 z-30 -translate-x-1/2 rounded-t bg-lplate px-1.5 py-0.5 font-display text-[10px] font-black text-white"
                        style={{ left: `${nowOffsetPx}px` }}
                      >
                        NOW
                      </div>
                    )}
                  </div>
                </div>

                {/* Road Lanes Body */}
                <div className="relative">
                  {lanes.map((lane) => {
                    const laneLessons = filteredLessons.filter((l) =>
                      laneMode === 'vehicles'
                        ? l.vehicleId === lane.id
                        : l.instructorId === lane.id
                    );

                    return (
                      <div
                        key={lane.id}
                        className="group/lane flex border-b-2 border-paper-line last:border-b-0"
                      >
                        {/* Sticky Lane Header */}
                        <div className="sticky left-0 z-20 flex w-[220px] shrink-0 flex-col justify-center gap-1.5 border-r-2 border-asphalt bg-white px-3 py-3">
                          {lane.type === 'vehicle' ? (
                            <>
                              <NumberPlate
                                plate={lane.vehicle.plate}
                                health={lane.vehicle.health}
                                showHealthLabel={false}
                                size="sm"
                              />
                              <p className="truncate font-display text-sm font-black leading-tight text-asphalt">
                                {lane.title}
                              </p>
                              <p className="truncate text-[11px] font-bold text-muted">
                                {lane.instructor?.shortName} •{' '}
                                {lane.vehicle.health === 'good'
                                  ? 'OK'
                                  : lane.vehicle.health === 'service_soon'
                                    ? 'Service soon'
                                    : 'Fix needed'}
                              </p>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center gap-2">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-asphalt bg-signal font-display text-xs font-black text-asphalt">
                                  {lane.instructor.name
                                    .split(' ')
                                    .map((p) => p[0])
                                    .join('')}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-display text-sm font-black leading-tight text-asphalt">
                                    {lane.title}
                                  </p>
                                  <p className="truncate text-[11px] font-bold text-muted">
                                    {lane.subtitle}
                                  </p>
                                </div>
                              </div>
                              <p className="truncate text-[11px] text-muted">
                                {lane.instructor.areas.slice(0, 2).join(', ')}
                              </p>
                            </>
                          )}
                        </div>

                        {/* Asphalt Road Lane Track */}
                        <div
                          className="relative h-[94px] bg-[#ECEBE3]"
                          style={{ width: `${TIMELINE_WIDTH}px` }}
                        >
                          {/* Dashed road center line running down the lane */}
                          <div
                            className="road-dash-x-subtle pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2"
                            aria-hidden="true"
                          />

                          {/* Hourly clickable open slots */}
                          {HOURS.slice(0, -1).map((hour, idx) => {
                            const slotTime = `${String(hour).padStart(2, '0')}:00`;
                            return (
                              <button
                                key={hour}
                                type="button"
                                onClick={() =>
                                  handleOpenBook({
                                    startTime: slotTime,
                                    vehicleId:
                                      lane.type === 'vehicle' ? lane.id : undefined,
                                    instructorId:
                                      lane.type === 'instructor' ? lane.id : undefined,
                                  })
                                }
                                aria-label={`Book open slot on ${lane.title} at ${formatTime12h(slotTime)}`}
                                className="absolute bottom-0 top-0 border-l border-asphalt/10 text-transparent transition-colors hover:bg-signal/25 hover:text-asphalt focus-visible:bg-signal/35 focus-visible:text-asphalt"
                                style={{
                                  left: `${idx * PX_PER_HOUR}px`,
                                  width: `${PX_PER_HOUR}px`,
                                }}
                              >
                                <span className="flex h-full items-center justify-center font-display text-[11px] font-black">
                                  + Book
                                </span>
                              </button>
                            );
                          })}

                          {/* Lesson Blocks */}
                          {laneLessons.map((les) => {
                            const startOffset =
                              ((timeToMinutes(les.startTime) - DAY_START_MIN) / 60) * PX_PER_HOUR;
                            const widthPx = Math.max(
                              58,
                              (les.durationMin / 60) * PX_PER_HOUR - 4
                            );
                            const isMine =
                              isLearnerView && les.learnerId === (user?.learnerId || 'lrn-1');
                            const inst = schedule.instructors.find(
                              (i) => i.id === les.instructorId
                            );
                            const veh = schedule.vehicles.find((v) => v.id === les.vehicleId);
                            const penalty = isWithinPenaltyWindow(les.date, les.startTime);

                            return (
                              <button
                                key={les.id}
                                type="button"
                                onClick={() => handleOpenEdit(les)}
                                style={{
                                  left: `${startOffset + 2}px`,
                                  width: `${widthPx}px`,
                                }}
                                title={`${les.learnerName} • ${formatTime12h(les.startTime)} (${formatDuration(les.durationMin)})`}
                                className={`absolute bottom-2 top-2 z-10 flex flex-col justify-between overflow-hidden rounded-xl border-2 px-2 py-1.5 text-left transition-transform hover:-translate-y-0.5 ${getBlockClasses(les)}`}
                              >
                                <div className="flex items-start justify-between gap-1">
                                  <span className="truncate font-display text-xs font-black leading-tight">
                                    {isMine ? 'YOUR LESSON' : les.learnerName}
                                  </span>
                                  {les.homePickup && (
                                    <HomeIcon
                                      className="h-3 w-3 shrink-0 text-lplate"
                                      aria-label="Home pick-up"
                                    />
                                  )}
                                </div>

                                <div className="space-y-0.5">
                                  <p
                                    className={`truncate text-[10px] font-bold leading-none ${
                                      les.status === 'in_progress'
                                        ? 'text-signal'
                                        : 'text-asphalt/75'
                                    }`}
                                  >
                                    {formatTime12h(les.startTime)} • {les.durationMin}m
                                  </p>
                                  <p
                                    className={`truncate text-[10px] font-bold leading-none ${
                                      les.status === 'in_progress'
                                        ? 'text-white/80'
                                        : 'text-muted'
                                    }`}
                                  >
                                    {laneMode === 'vehicles' ? inst?.shortName : veh?.plate.slice(-4)}
                                    {penalty && les.status === 'scheduled' ? ' • <3h' : ''}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {/* Crisp Live L-Plate Red "NOW" Line across all road lanes */}
                  {showNowLine && (
                    <div
                      className="pointer-events-none absolute bottom-0 top-0 z-20 w-[3px] bg-lplate"
                      style={{ left: `${220 + nowOffsetPx}px` }}
                      aria-hidden="true"
                    >
                      <span className="absolute -left-[5px] -top-1.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-lplate animate-now-pulse" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* MOBILE: Vertical Day Timeline (6 AM – 8 PM) */}
          <div className="space-y-2 md:hidden">
            {showNowLine && (
              <div className="flex items-center gap-2 rounded-xl border-2 border-lplate bg-lplate-tint px-3 py-2 text-xs font-bold text-lplate-dark">
                <span className="h-2.5 w-2.5 rounded-full bg-lplate animate-now-pulse" />
                <span>
                  Current time: <strong>{formatTime12h(minutesToTime(nowMin))} IST</strong>
                </span>
              </div>
            )}

            <div className="road-card overflow-hidden bg-white">
              {HOURS.slice(0, -1).map((hour) => {
                const startM = hour * 60;
                const endM = (hour + 1) * 60;
                const hourLessons = filteredLessons.filter((l) => {
                  const lm = timeToMinutes(l.startTime);
                  return lm >= startM && lm < endM;
                });
                const isNowHour = showNowLine && nowMin >= startM && nowMin < endM;
                const slotTime = `${String(hour).padStart(2, '0')}:00`;

                return (
                  <div
                    key={hour}
                    className={`relative border-b border-paper-line p-3 last:border-b-0 ${
                      isNowHour ? 'bg-lplate-tint/35' : ''
                    }`}
                  >
                    {/* Live NOW horizontal rule on mobile */}
                    {isNowHour && (
                      <div
                        className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-lplate"
                        aria-hidden="true"
                      >
                        <span className="rounded bg-lplate px-1.5 py-0.5 text-white">
                          NOW {formatTime12h(minutesToTime(nowMin))}
                        </span>
                        <span className="h-[2px] flex-1 bg-lplate" />
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      <div className="w-16 shrink-0 pt-0.5">
                        <p className="font-display text-sm font-black text-asphalt">
                          {formatTime12h(slotTime)}
                        </p>
                      </div>

                      <div className="min-w-0 flex-1 space-y-2">
                        {hourLessons.map((les) => {
                          const veh = schedule.vehicles.find((v) => v.id === les.vehicleId);
                          const inst = schedule.instructors.find(
                            (i) => i.id === les.instructorId
                          );
                          const penalty = isWithinPenaltyWindow(les.date, les.startTime);

                          return (
                            <button
                              key={les.id}
                              type="button"
                              onClick={() => handleOpenEdit(les)}
                              className={`w-full rounded-xl border-2 p-2.5 text-left ${getBlockClasses(les)}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="truncate font-display text-sm font-black">
                                    {les.learnerName}
                                  </p>
                                  <p
                                    className={`text-xs font-bold ${
                                      les.status === 'in_progress'
                                        ? 'text-signal'
                                        : 'text-muted'
                                    }`}
                                  >
                                    {formatTime12h(les.startTime)} • {formatDuration(les.durationMin)}{' '}
                                    • {inst?.shortName}
                                  </p>
                                </div>
                                <StatusBadge status={les.status} />
                              </div>

                              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                                {veh && (
                                  <span className="rounded bg-paper-warm px-1.5 py-0.5 text-asphalt">
                                    {veh.plate}
                                  </span>
                                )}
                                {les.homePickup && (
                                  <span className="inline-flex items-center gap-1 rounded bg-paper-warm px-1.5 py-0.5 text-asphalt">
                                    <HomeIcon className="h-3 w-3 text-lplate" aria-hidden="true" />
                                    {les.pickupArea}
                                  </span>
                                )}
                                {penalty && les.status === 'scheduled' && (
                                  <span className="rounded bg-signal px-1.5 py-0.5 text-asphalt">
                                    &lt;3 hr cancel uses lesson
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => handleOpenBook({ startTime: slotTime })}
                          className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-asphalt/35 bg-paper px-3 py-2 font-display text-xs font-extrabold text-asphalt/80 hover:border-asphalt hover:bg-signal/30"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Book {formatTime12h(slotTime)} slot
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* Booking / Edit Modal Sheet */}
      {schedule && (
        <LessonModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          mode={modalMode}
          lesson={activeLesson}
          defaultValues={modalDefaults}
          date={date}
          vehicles={schedule.vehicles}
          instructors={schedule.instructors}
          learners={schedule.learners}
          currentUser={user}
          onSuccess={(msg, variant) => {
            showToast(msg, variant);
            loadSchedule(date);
          }}
        />
      )}
    </div>
  );
}
