import { apiClient, IS_MOCK_MODE, mockDelay } from './client';
import {
  loadMockLessons,
  MOCK_INSTRUCTORS,
  MOCK_LEARNERS,
  MOCK_VEHICLES,
  saveMockLessons,
} from './mockData';
import { formatTime12h, isWithinPenaltyWindow, minutesToTime, timeToMinutes } from '../utils/format';

export const DAY_START_MIN = 6 * 60; // 06:00 AM
export const DAY_END_MIN = 20 * 60; // 08:00 PM

function overlaps(startA, durA, startB, durB) {
  const sA = timeToMinutes(startA);
  const eA = sA + durA;
  const sB = timeToMinutes(startB);
  const eB = sB + durB;
  return sA < eB && sB < eA;
}

/**
 * Checks whether a vehicle or instructor already has a lesson overlapping
 * [startTime, startTime + durationMin] on the given date.
 */
export function findSlotConflicts(lessons, candidate, excludeLessonId = null) {
  const activeOnDate = lessons.filter(
    (l) => l.date === candidate.date && l.status !== 'cancelled' && l.id !== excludeLessonId
  );

  const vehicleConflict = activeOnDate.find(
    (l) =>
      l.vehicleId === candidate.vehicleId &&
      overlaps(l.startTime, l.durationMin, candidate.startTime, candidate.durationMin)
  );

  const instructorConflict = activeOnDate.find(
    (l) =>
      l.instructorId === candidate.instructorId &&
      overlaps(l.startTime, l.durationMin, candidate.startTime, candidate.durationMin)
  );

  if (!vehicleConflict && !instructorConflict) return null;

  // Suggest the next free slot (in 15-min steps) after the conflict
  let suggestedTime = null;
  for (let m = timeToMinutes(candidate.startTime) + 15; m + candidate.durationMin <= DAY_END_MIN; m += 15) {
    const tStr = minutesToTime(m);
    const hit = activeOnDate.some(
      (l) =>
        (l.vehicleId === candidate.vehicleId || l.instructorId === candidate.instructorId) &&
        overlaps(l.startTime, l.durationMin, tStr, candidate.durationMin)
    );
    if (!hit) {
      suggestedTime = tStr;
      break;
    }
  }

  const parts = [];
  if (vehicleConflict) {
    const veh = MOCK_VEHICLES.find((v) => v.id === vehicleConflict.vehicleId);
    parts.push(
      `${veh ? `${veh.model} (${veh.plate})` : 'That vehicle'} is booked by ${vehicleConflict.learnerName} from ${formatTime12h(vehicleConflict.startTime)} to ${formatTime12h(minutesToTime(timeToMinutes(vehicleConflict.startTime) + vehicleConflict.durationMin))}`
    );
  }
  if (instructorConflict && instructorConflict.id !== vehicleConflict?.id) {
    const inst = MOCK_INSTRUCTORS.find((i) => i.id === instructorConflict.instructorId);
    parts.push(
      `${inst ? inst.name : 'That instructor'} is teaching ${instructorConflict.learnerName} from ${formatTime12h(instructorConflict.startTime)} to ${formatTime12h(minutesToTime(timeToMinutes(instructorConflict.startTime) + instructorConflict.durationMin))}`
    );
  }

  return {
    message: `Slot already taken — ${parts.join(' and ')}.`,
    suggestedTime,
    vehicleConflict,
    instructorConflict,
  };
}

export async function getScheduleData(date) {
  if (IS_MOCK_MODE) {
    await mockDelay(160);
    const allLessons = loadMockLessons();
    return {
      date,
      lessons: allLessons.filter((l) => l.date === date && l.status !== 'cancelled'),
      vehicles: MOCK_VEHICLES,
      instructors: MOCK_INSTRUCTORS,
      learners: MOCK_LEARNERS,
    };
  }
  const { data } = await apiClient.get('/schedule', { params: { date } });
  return data;
}

export async function bookLesson(payload) {
  if (IS_MOCK_MODE) {
    await mockDelay(240);
    const lessons = loadMockLessons();

    const startMin = timeToMinutes(payload.startTime);
    if (startMin < DAY_START_MIN || startMin + payload.durationMin > DAY_END_MIN) {
      const err = new Error('Lessons must start and finish between 6:00 AM and 8:00 PM.');
      err.code = 'OUT_OF_HOURS';
      throw err;
    }

    const instructor = MOCK_INSTRUCTORS.find((i) => i.id === payload.instructorId);
    if (payload.womanInstructorRequested && instructor?.gender !== 'female') {
      const err = new Error(
        'Woman instructor option is on. Please choose Sneha Deshmukh or Priya Joshi.'
      );
      err.code = 'WOMAN_INSTRUCTOR_REQUIRED';
      throw err;
    }

    const conflict = findSlotConflicts(lessons, payload);
    if (conflict) {
      const err = new Error(conflict.message);
      err.code = 'SLOT_CONFLICT';
      err.suggestedTime = conflict.suggestedTime;
      throw err;
    }

    const learner = MOCK_LEARNERS.find((l) => l.id === payload.learnerId);
    const newLesson = {
      id: `les-${Date.now()}`,
      date: payload.date,
      startTime: payload.startTime,
      durationMin: Number(payload.durationMin),
      vehicleId: payload.vehicleId,
      instructorId: payload.instructorId,
      learnerId: payload.learnerId || 'lrn-walkin',
      learnerName: payload.learnerName || learner?.name || 'New Learner',
      courseId: payload.courseId || learner?.courseId || 'car-learner',
      status: 'scheduled',
      homePickup: Boolean(payload.homePickup),
      pickupArea: payload.pickupArea || 'Kothrud',
      womanInstructorRequested: Boolean(payload.womanInstructorRequested),
      lessonNumber: learner ? Math.min(learner.lessonsTotal, learner.lessonsCompleted + 1) : 1,
      totalLessons: learner ? learner.lessonsTotal : 20,
      note: payload.note || '',
    };

    const updated = [...lessons, newLesson];
    saveMockLessons(updated);
    return newLesson;
  }

  const { data } = await apiClient.post('/lessons', payload);
  return data;
}

export async function rescheduleLesson(lessonId, payload) {
  if (IS_MOCK_MODE) {
    await mockDelay(220);
    const lessons = loadMockLessons();
    const existing = lessons.find((l) => l.id === lessonId);
    if (!existing) {
      throw new Error('Lesson not found.');
    }

    const merged = {
      ...existing,
      ...payload,
      durationMin: Number(payload.durationMin ?? existing.durationMin),
    };

    const startMin = timeToMinutes(merged.startTime);
    if (startMin < DAY_START_MIN || startMin + merged.durationMin > DAY_END_MIN) {
      const err = new Error('Lessons must start and finish between 6:00 AM and 8:00 PM.');
      err.code = 'OUT_OF_HOURS';
      throw err;
    }

    const conflict = findSlotConflicts(lessons, merged, lessonId);
    if (conflict) {
      const err = new Error(conflict.message);
      err.code = 'SLOT_CONFLICT';
      err.suggestedTime = conflict.suggestedTime;
      throw err;
    }

    const penaltyApplied = isWithinPenaltyWindow(existing.date, existing.startTime);
    const updated = lessons.map((l) => (l.id === lessonId ? merged : l));
    saveMockLessons(updated);
    return { lesson: merged, penaltyApplied };
  }

  const { data } = await apiClient.patch(`/lessons/${lessonId}`, payload);
  return data;
}

export async function cancelLesson(lessonId) {
  if (IS_MOCK_MODE) {
    await mockDelay(220);
    const lessons = loadMockLessons();
    const existing = lessons.find((l) => l.id === lessonId);
    if (!existing) {
      throw new Error('Lesson not found.');
    }
    const penaltyApplied = isWithinPenaltyWindow(existing.date, existing.startTime);
    const updated = lessons.map((l) =>
      l.id === lessonId ? { ...l, status: 'cancelled', penaltyApplied } : l
    );
    saveMockLessons(updated);
    return { cancelledId: lessonId, penaltyApplied };
  }

  const { data } = await apiClient.delete(`/lessons/${lessonId}`);
  return data;
}
