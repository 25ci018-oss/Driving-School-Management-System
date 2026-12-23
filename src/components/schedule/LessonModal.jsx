import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Car,
  Clock,
  Home as HomeIcon,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { bookLesson, cancelLesson, rescheduleLesson } from '../../api';
import { COURSES, getCourseById, PUNE_AREAS } from '../../utils/constants';
import {
  formatCountdown,
  formatDateReadable,
  formatDuration,
  formatTime12h,
  getMinutesUntilLesson,
  isWithinPenaltyWindow,
  minutesToTime,
} from '../../utils/format';
import { ModalSheet, NumberPlate, RoadSignAlert, StatusBadge } from '../ui';

const TIME_OPTIONS = [];
for (let m = 6 * 60; m <= 19 * 60 + 30; m += 15) {
  TIME_OPTIONS.push(minutesToTime(m));
}

export function LessonModal({
  open,
  onClose,
  mode, // 'book' | 'edit'
  lesson,
  defaultValues,
  date,
  vehicles,
  instructors,
  learners,
  currentUser,
  onSuccess,
}) {
  const isLearner = currentUser?.role === 'learner';

  const [learnerId, setLearnerId] = useState('');
  const [learnerName, setLearnerName] = useState('');
  const [courseId, setCourseId] = useState('car-licence');
  const [startTime, setStartTime] = useState('09:00');
  const [durationMin, setDurationMin] = useState(45);
  const [vehicleId, setVehicleId] = useState('');
  const [instructorId, setInstructorId] = useState('');
  const [homePickup, setHomePickup] = useState(true);
  const [pickupArea, setPickupArea] = useState('Kothrud');
  const [womanInstructorOnly, setWomanInstructorOnly] = useState(false);
  const [note, setNote] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState('');
  const [suggestedTime, setSuggestedTime] = useState(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSuggestedTime(null);
    setConfirmCancel(false);

    if (mode === 'edit' && lesson) {
      setLearnerId(lesson.learnerId || '');
      setLearnerName(lesson.learnerName || '');
      setCourseId(lesson.courseId || 'car-licence');
      setStartTime(lesson.startTime || '09:00');
      setDurationMin(lesson.durationMin || 45);
      setVehicleId(lesson.vehicleId || vehicles[0]?.id || '');
      setInstructorId(lesson.instructorId || instructors[0]?.id || '');
      setHomePickup(Boolean(lesson.homePickup));
      setPickupArea(lesson.pickupArea || 'Kothrud');
      setWomanInstructorOnly(Boolean(lesson.womanInstructorRequested));
      setNote(lesson.note || '');
    } else {
      const defLearner = isLearner
        ? learners.find((l) => l.id === currentUser.learnerId) || learners[0]
        : learners.find((l) => l.id === defaultValues?.learnerId) || learners[0];

      const defCourse = getCourseById(defLearner?.courseId || 'car-licence');
      const defWoman = Boolean(
        defaultValues?.womanInstructorOnly ?? defLearner?.womanInstructorOnly
      );

      setLearnerId(defLearner?.id || 'lrn-1');
      setLearnerName(defLearner?.name || 'Aarav Kulkarni');
      setCourseId(defCourse.id);
      setStartTime(defaultValues?.startTime || '10:00');
      setDurationMin(defCourse.durationMin);
      setHomePickup(defLearner?.homePickupDefault ?? true);
      setPickupArea(defLearner?.area || 'Kothrud');
      setWomanInstructorOnly(defWoman);
      setNote('');

      const matchingInst = defaultValues?.instructorId
        ? instructors.find((i) => i.id === defaultValues.instructorId)
        : defWoman
          ? instructors.find((i) => i.gender === 'female')
          : instructors[0];
      setInstructorId(matchingInst?.id || instructors[0]?.id || '');

      const matchingVeh = defaultValues?.vehicleId
        ? vehicles.find((v) => v.id === defaultValues.vehicleId)
        : vehicles.find((v) => v.type === defCourse.vehicleType && v.health !== 'issue') ||
          vehicles[0];
      setVehicleId(matchingVeh?.id || vehicles[0]?.id || '');
    }
  }, [open, mode, lesson, defaultValues, vehicles, instructors, learners, isLearner, currentUser]);

  const filteredInstructors = useMemo(() => {
    if (!womanInstructorOnly) return instructors;
    return instructors.filter((i) => i.gender === 'female');
  }, [instructors, womanInstructorOnly]);

  // Auto-switch instructor when "Woman instructor" is toggled on
  const handleToggleWomanInstructor = (checked) => {
    setWomanInstructorOnly(checked);
    if (checked) {
      const cur = instructors.find((i) => i.id === instructorId);
      if (cur?.gender !== 'female') {
        const firstFemale = instructors.find((i) => i.gender === 'female');
        if (firstFemale) setInstructorId(firstFemale.id);
      }
    }
  };

  const handleCourseChange = (newCourseId) => {
    setCourseId(newCourseId);
    const c = getCourseById(newCourseId);
    setDurationMin(c.durationMin);
    const currentVeh = vehicles.find((v) => v.id === vehicleId);
    if (currentVeh && currentVeh.type !== c.vehicleType) {
      const match =
        vehicles.find((v) => v.type === c.vehicleType && v.health !== 'issue') ||
        vehicles.find((v) => v.type === c.vehicleType);
      if (match) setVehicleId(match.id);
    }
  };

  const handleLearnerSelect = (newId) => {
    setLearnerId(newId);
    const found = learners.find((l) => l.id === newId);
    if (found) {
      setLearnerName(found.name);
      handleCourseChange(found.courseId);
      setPickupArea(found.area || 'Kothrud');
      setHomePickup(found.homePickupDefault);
      if (found.womanInstructorOnly) handleToggleWomanInstructor(true);
    }
  };

  const inPenaltyWindow =
    mode === 'edit' && lesson ? isWithinPenaltyWindow(lesson.date, lesson.startTime) : false;
  const minsUntil =
    mode === 'edit' && lesson ? getMinutesUntilLesson(lesson.date, lesson.startTime) : null;
  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuggestedTime(null);

    if (!learnerName.trim()) {
      setError('Please pick or enter a learner name.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        date: mode === 'edit' && lesson ? lesson.date : date,
        startTime,
        durationMin: Number(durationMin),
        vehicleId,
        instructorId,
        learnerId,
        learnerName: learnerName.trim(),
        courseId,
        homePickup,
        pickupArea: homePickup ? pickupArea : 'Branch (Kothrud)',
        womanInstructorRequested: womanInstructorOnly,
        note: note.trim(),
      };

      if (mode === 'edit' && lesson) {
        const res = await rescheduleLesson(lesson.id, payload);
        onSuccess(
          res.penaltyApplied
            ? 'Lesson moved. Because it was within 3 hours, 1 lesson credit was counted.'
            : `Lesson moved to ${formatTime12h(startTime)}.`,
          res.penaltyApplied ? 'warning' : 'success'
        );
      } else {
        await bookLesson(payload);
        onSuccess(`Booked ${learnerName.trim()} for ${formatTime12h(startTime)}.`, 'success');
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save lesson.');
      setSuggestedTime(err.suggestedTime || null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelLesson = async () => {
    if (!lesson) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await cancelLesson(lesson.id);
      onSuccess(
        res.penaltyApplied
          ? 'Lesson cancelled. Less than 3 hours remained, so 1 lesson credit was still used.'
          : 'Lesson cancelled with no penalty (more than 3 hours before start).',
        res.penaltyApplied ? 'warning' : 'info'
      );
      onClose();
    } catch (err) {
      setError(err.message || 'Could not cancel lesson.');
    } finally {
      setSubmitting(false);
    }
  };

  const isCompleted = mode === 'edit' && lesson?.status === 'completed';

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={mode === 'edit' ? `Manage Lesson • ${lesson?.learnerName}` : 'Book a Lesson Slot'}
      subtitle={`${formatDateReadable(mode === 'edit' && lesson ? lesson.date : date)} • Hours 6 AM – 8 PM (IST)`}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'edit' && lesson && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-paper-line bg-paper-warm px-3 py-2">
            <StatusBadge status={lesson.status} />
            <span className="text-xs font-bold text-asphalt">
              Lesson {lesson.lessonNumber} of {lesson.totalLessons} •{' '}
              {formatTime12h(lesson.startTime)} ({formatDuration(lesson.durationMin)})
            </span>
          </div>
        )}

        {/* Prominent 3-hour cancellation / move warning */}
        {mode === 'edit' && !isCompleted && (
          inPenaltyWindow ? (
            <RoadSignAlert
              variant="warning"
              title={`Less than 3 hours left (${formatCountdown(minsUntil)} away)`}
            >
              Cancelling or moving this lesson less than <strong>3 hours before start</strong>{' '}
              still uses <strong>1 lesson credit</strong>.
            </RoadSignAlert>
          ) : (
            <p className="rounded-lg border border-paper-line bg-paper-warm px-3 py-2 text-xs text-muted">
              Free cancellation or move up to <strong>3 hours before</strong> start. Cancelling
              under 3 hours still uses the lesson.
            </p>
          )
        )}

        {/* Vehicle issue notice */}
        {selectedVehicle?.health === 'issue' && (
          <RoadSignAlert variant="warning" title="Vehicle needs quick fix">
            <strong>{selectedVehicle.plate}</strong>: {selectedVehicle.healthNote}. Consider picking
            another road-ready vehicle.
          </RoadSignAlert>
        )}

        {/* Conflict / Validation STOP sign alert */}
        {error && (
          <RoadSignAlert
            variant="danger"
            title={suggestedTime ? 'Slot already taken' : 'Please check this slot'}
            action={
              suggestedTime && (
                <button
                  type="button"
                  onClick={() => {
                    setStartTime(suggestedTime);
                    setError('');
                    setSuggestedTime(null);
                  }}
                  className="rounded-lg border-2 border-asphalt bg-signal px-3 py-1.5 font-display text-xs font-black text-asphalt hover:bg-signal/90"
                >
                  Use next free slot: {formatTime12h(suggestedTime)}
                </button>
              )
            }
          >
            {error}
          </RoadSignAlert>
        )}

        {/* Learner & Course */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="les-learner"
              className="block font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
            >
              Learner
            </label>
            {isLearner ? (
              <input
                id="les-learner"
                type="text"
                value={learnerName}
                readOnly
                className="mt-1 w-full rounded-lg border-2 border-paper-line bg-paper-warm px-3 py-2.5 text-sm font-bold text-asphalt"
              />
            ) : (
              <select
                id="les-learner"
                value={learnerId}
                disabled={isCompleted}
                onChange={(e) => handleLearnerSelect(e.target.value)}
                className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold text-asphalt disabled:bg-paper-warm"
              >
                {learners.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.area})
                  </option>
                ))}
                {!learners.some((l) => l.id === learnerId) && learnerId && (
                  <option value={learnerId}>{learnerName}</option>
                )}
              </select>
            )}
          </div>

          <div>
            <label
              htmlFor="les-course"
              className="block font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
            >
              Course / Session Type
            </label>
            <select
              id="les-course"
              value={courseId}
              disabled={isCompleted}
              onChange={(e) => handleCourseChange(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold text-asphalt disabled:bg-paper-warm"
            >
              {COURSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.durationMin} min)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Time & Duration (6 AM – 8 PM) */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="les-time"
              className="flex items-center gap-1 font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Start Time (6 AM – 8 PM)
            </label>
            <select
              id="les-time"
              value={startTime}
              disabled={isCompleted}
              onChange={(e) => {
                setStartTime(e.target.value);
                setError('');
                setSuggestedTime(null);
              }}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold text-asphalt disabled:bg-paper-warm"
            >
              {TIME_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {formatTime12h(t)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="les-duration"
              className="flex items-center gap-1 font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Duration
            </label>
            <select
              id="les-duration"
              value={durationMin}
              disabled={isCompleted}
              onChange={(e) => setDurationMin(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold text-asphalt disabled:bg-paper-warm"
            >
              <option value={30}>30 min (Two-Wheeler)</option>
              <option value={45}>45 min (Car lesson)</option>
              <option value={60}>60 min (Refresher / Double)</option>
            </select>
          </div>
        </div>

        {/* Option Toggles: Home pick-up & Woman instructor */}
        <div className="grid gap-3 sm:grid-cols-2">
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 transition-colors ${
              homePickup
                ? 'border-asphalt bg-signal-tint'
                : 'border-paper-line bg-white hover:border-asphalt/50'
            }`}
          >
            <input
              type="checkbox"
              checked={homePickup}
              disabled={isCompleted}
              onChange={(e) => setHomePickup(e.target.checked)}
              className="mt-0.5 h-5 w-5 accent-[#1F2328]"
            />
            <div className="text-sm">
              <span className="flex items-center gap-1 font-display font-black text-asphalt">
                <HomeIcon className="h-4 w-4 text-lplate" aria-hidden="true" />
                Home pick-up
              </span>
              <span className="block text-xs text-muted">Instructor picks up at your gate</span>
            </div>
          </label>

          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 transition-colors ${
              womanInstructorOnly
                ? 'border-asphalt bg-go-tint'
                : 'border-paper-line bg-white hover:border-asphalt/50'
            }`}
          >
            <input
              type="checkbox"
              checked={womanInstructorOnly}
              disabled={isCompleted}
              onChange={(e) => handleToggleWomanInstructor(e.target.checked)}
              className="mt-0.5 h-5 w-5 accent-[#1E8E5A]"
            />
            <div className="text-sm">
              <span className="flex items-center gap-1 font-display font-black text-asphalt">
                <UserCheck className="h-4 w-4 text-go" aria-hidden="true" />
                Woman instructor
              </span>
              <span className="block text-xs text-muted">Matches Sneha or Priya only</span>
            </div>
          </label>
        </div>

        {homePickup && (
          <div>
            <label
              htmlFor="les-area"
              className="block font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
            >
              Pick-up Area (Pune)
            </label>
            <select
              id="les-area"
              value={pickupArea}
              disabled={isCompleted}
              onChange={(e) => setPickupArea(e.target.value)}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold text-asphalt disabled:bg-paper-warm"
            >
              {PUNE_AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Vehicle & Instructor */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="les-vehicle"
              className="flex items-center gap-1 font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
            >
              <Car className="h-3.5 w-3.5" aria-hidden="true" />
              Vehicle Lane
            </label>
            <select
              id="les-vehicle"
              value={vehicleId}
              disabled={isCompleted}
              onChange={(e) => {
                setVehicleId(e.target.value);
                setError('');
                setSuggestedTime(null);
              }}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold text-asphalt disabled:bg-paper-warm"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.model} • {v.plate} {v.health === 'issue' ? '⚠ Fix needed' : ''}
                </option>
              ))}
            </select>
            {selectedVehicle && (
              <div className="mt-1.5">
                <NumberPlate plate={selectedVehicle.plate} health={selectedVehicle.health} size="sm" />
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="les-instructor"
              className="flex items-center gap-1 font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Instructor
            </label>
            <select
              id="les-instructor"
              value={instructorId}
              disabled={isCompleted}
              onChange={(e) => {
                setInstructorId(e.target.value);
                setError('');
                setSuggestedTime(null);
              }}
              className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2.5 text-sm font-bold text-asphalt disabled:bg-paper-warm"
            >
              {filteredInstructors.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} {i.gender === 'female' ? '(Woman)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label
            htmlFor="les-note"
            className="block font-display text-xs font-extrabold uppercase tracking-wide text-asphalt"
          >
            Focus note (optional)
          </label>
          <input
            id="les-note"
            type="text"
            value={note}
            disabled={isCompleted}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Slope start, reverse parking, FC Road traffic"
            className="mt-1 w-full rounded-lg border-2 border-asphalt bg-white px-3 py-2 text-sm text-asphalt placeholder:text-muted/70 disabled:bg-paper-warm"
          />
        </div>

        {/* Actions */}
        {!isCompleted && (
          <div className="flex flex-col-reverse gap-2.5 border-t-2 border-paper-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            {mode === 'edit' && lesson ? (
              !confirmCancel ? (
                <button
                  type="button"
                  onClick={() => setConfirmCancel(true)}
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-lplate bg-lplate-tint px-3.5 py-2.5 font-display text-xs font-black text-lplate-dark hover:bg-lplate hover:text-white"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Cancel Lesson
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCancelLesson}
                    disabled={submitting}
                    className="rounded-xl border-2 border-asphalt bg-lplate px-3.5 py-2 font-display text-xs font-black text-white hover:bg-lplate-dark"
                  >
                    {inPenaltyWindow ? 'Confirm (uses 1 lesson)' : 'Yes, Cancel Slot'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(false)}
                    className="rounded-xl border-2 border-paper-line bg-white px-3 py-2 text-xs font-bold text-asphalt"
                  >
                    Keep
                  </button>
                </div>
              )
            ) : (
              <span className="text-xs text-muted">
                Slot clash check runs automatically before saving.
              </span>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border-2 border-asphalt bg-white px-4 py-2.5 font-display text-sm font-extrabold text-asphalt hover:bg-paper-warm"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl border-2 border-asphalt bg-signal px-5 py-2.5 font-display text-sm font-black text-asphalt shadow-[0_2px_0_#1F2328] hover:bg-signal/90 disabled:opacity-60"
              >
                {submitting
                  ? 'Saving...'
                  : mode === 'edit'
                    ? 'Save / Move'
                    : 'Confirm Booking'}
              </button>
            </div>
          </div>
        )}
      </form>
    </ModalSheet>
  );
}
