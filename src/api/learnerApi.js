import { apiClient, IS_MOCK_MODE, mockDelay } from './client';
import {
  loadMockLessons,
  MOCK_INSTRUCTORS,
  MOCK_LEARNERS,
  MOCK_VEHICLES,
} from './mockData';
import { getTodayIST, timeToMinutes } from '../utils/format';

export async function getLearnerDashboard(learnerId = 'lrn-1') {
  if (IS_MOCK_MODE) {
    await mockDelay(180);
    const learner = MOCK_LEARNERS.find((l) => l.id === learnerId) ?? MOCK_LEARNERS[0];
    const instructor =
      MOCK_INSTRUCTORS.find((i) => i.id === learner.preferredInstructorId) ?? MOCK_INSTRUCTORS[0];
    const lessons = loadMockLessons();
    const today = getTodayIST();

    const upcomingLessons = lessons
      .filter(
        (les) =>
          les.learnerId === learner.id &&
          les.status !== 'cancelled' &&
          les.status !== 'completed' &&
          les.date >= today
      )
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
      })
      .map((les) => ({
        ...les,
        instructor: MOCK_INSTRUCTORS.find((i) => i.id === les.instructorId) ?? null,
        vehicle: MOCK_VEHICLES.find((v) => v.id === les.vehicleId) ?? null,
      }));

    return {
      learner,
      instructor,
      upcomingLessons,
      nextLesson: upcomingLessons[0] ?? null,
    };
  }

  const { data } = await apiClient.get(`/learners/${learnerId}/dashboard`);
  return data;
}

export async function getLearnerList() {
  if (IS_MOCK_MODE) {
    await mockDelay(140);
    return MOCK_LEARNERS;
  }
  const { data } = await apiClient.get('/learners');
  return data;
}
