import { apiClient, IS_MOCK_MODE, mockDelay } from './client';
import { loadMockLessons, MOCK_INSTRUCTORS, MOCK_LEARNERS, MOCK_VEHICLES, saveMockLessons } from './mockData';
import { getTodayIST, timeToMinutes } from '../utils/format';

const SKILL_NOTES_KEY = 'firstgear_skill_notes_v1';

export async function getInstructorToday(instructorId = 'inst-1') {
  if (IS_MOCK_MODE) {
    await mockDelay(160);
    const today = getTodayIST();
    const instructor = MOCK_INSTRUCTORS.find((i) => i.id === instructorId) || MOCK_INSTRUCTORS[0];
    const allLessons = loadMockLessons();
    const todayLessons = allLessons
      .filter((l) => l.date === today && l.instructorId === instructor.id && l.status !== 'cancelled')
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
      .map((l) => ({
        ...l,
        vehicle: MOCK_VEHICLES.find((v) => v.id === l.vehicleId),
        learner: MOCK_LEARNERS.find((lr) => lr.id === l.learnerId),
      }));

    return {
      instructor,
      lessons: todayLessons,
      vehicles: MOCK_VEHICLES,
      learners: MOCK_LEARNERS,
    };
  }
  const { data } = await apiClient.get(`/instructors/${instructorId}/today`);
  return data;
}

export async function setLessonStatus(lessonId, status) {
  if (IS_MOCK_MODE) {
    await mockDelay(150);
    const lessons = loadMockLessons();
    const updated = lessons.map((l) => (l.id === lessonId ? { ...l, status } : l));
    saveMockLessons(updated);
    return updated.find((l) => l.id === lessonId);
  }
  const { data } = await apiClient.patch(`/lessons/${lessonId}/status`, { status });
  return data;
}

export async function saveLessonSkillRatings({ learnerId, learnerName, lessonId, ratings, note, tags }) {
  if (IS_MOCK_MODE) {
    await mockDelay(200);
    let existing = [];
    try {
      existing = JSON.parse(localStorage.getItem(SKILL_NOTES_KEY) || '[]');
    } catch {
      existing = [];
    }
    const entry = {
      id: `sk-${Date.now()}`,
      date: getTodayIST(),
      learnerId,
      learnerName,
      lessonId,
      ratings,
      note,
      tags,
    };
    try {
      localStorage.setItem(SKILL_NOTES_KEY, JSON.stringify([entry, ...existing]));
    } catch {
      // ignore
    }
    return entry;
  }
  const { data } = await apiClient.post('/lesson-notes', {
    learnerId,
    lessonId,
    ratings,
    note,
    tags,
  });
  return data;
}

export function getRecentSkillNotes() {
  try {
    return JSON.parse(localStorage.getItem(SKILL_NOTES_KEY) || '[]');
  } catch {
    return [];
  }
}
