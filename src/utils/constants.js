import { formatINR } from './format';

export const COURSES = [
  {
    id: 'two-wheeler',
    name: 'Two-Wheeler',
    shortName: 'Scooter / Bike',
    vehicleType: 'two-wheeler',
    price: 3500,
    lessons: 10,
    durationMin: 30,
    includesLicence: false,
    description: '10 × 30 min sessions for gearless scooter or bike. Ideal for Pune city traffic.',
  },
  {
    id: 'car-learner',
    name: 'Car Learner',
    shortName: 'Car (Lessons)',
    vehicleType: 'car',
    price: 7500,
    lessons: 20,
    durationMin: 45,
    includesLicence: false,
    description: '20 × 45 min hands-on lessons in dual-control hatchbacks with clutch & slope practice.',
  },
  {
    id: 'car-licence',
    name: 'Car + Licence',
    shortName: 'Car + RTO',
    vehicleType: 'car',
    price: 10500,
    lessons: 20,
    durationMin: 45,
    includesLicence: true,
    description: '20 × 45 min lessons plus full Learner’s Licence, RTO test slot, and paperwork help.',
  },
  {
    id: 'refresher',
    name: 'Refresher',
    shortName: 'Refresher (1 hr)',
    vehicleType: 'car',
    price: 700,
    lessons: 1,
    durationMin: 60,
    includesLicence: false,
    unitLabel: 'per hour',
    description: 'One-on-one confidence builder for licensed drivers — highway, parking, or night driving.',
  },
];

export const EXTRA_LESSON_FEE = 450;

export const PUNE_AREAS = [
  'Kothrud',
  'Baner',
  'Wakad',
  'Aundh',
  'Deccan Gymkhana',
  'Shivajinagar',
  'Viman Nagar',
  'Kharadi',
  'Hinjewadi Phase 1',
  'Karve Nagar',
  'Bavdhan',
  'Pashan',
];

export function getCourseById(id) {
  return COURSES.find((c) => c.id === id) ?? COURSES[2];
}

export function getCourseLabel(course) {
  if (!course) return '';
  if (course.id === 'refresher') {
    return `${formatINR(course.price)} / hour`;
  }
  return `${formatINR(course.price)} • ${course.lessons} × ${course.durationMin} min`;
}

export const ROAD_MILESTONES = [
  { key: 'enquiry', label: 'Enquiry', shortLabel: 'Enquiry' },
  { key: 'trial', label: 'Trial', shortLabel: 'Trial' },
  { key: 'enrolled', label: 'Enrolled', shortLabel: 'Enrolled' },
  { key: 'lessons', label: 'Lessons', shortLabel: 'Lessons' },
  { key: 'll', label: "Learner's Licence", shortLabel: 'LL Issued' },
  { key: 'rto_test', label: 'RTO Test', shortLabel: 'RTO Test' },
  { key: 'licence', label: 'Licence', shortLabel: 'Licence' },
];
