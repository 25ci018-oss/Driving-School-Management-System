import { apiClient, IS_MOCK_MODE, mockDelay } from './client';
import { MOCK_LEARNERS, MOCK_VEHICLES, MOCK_INSTRUCTORS } from './mockData';
import { getTodayIST } from '../utils/format';

// --- Storage helpers so changes persist cleanly during demo session ---
function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

const ENQUIRIES_KEY = 'firstgear_enquiries_v1';
const INVOICES_KEY = 'firstgear_invoices_v1';
const LICENCES_KEY = 'firstgear_licences_v1';
const VEHICLES_KEY = 'firstgear_vehicles_v1';
const BREAKDOWNS_KEY = 'firstgear_breakdowns_v1';
const LEARNERS_EXTRA_KEY = 'firstgear_learners_extra_v1';
const SETTINGS_KEY = 'firstgear_settings_v1';
const MOCK_TEST_HISTORY_KEY = 'firstgear_mock_tests_v1';

const DEFAULT_ENQUIRIES = [
  {
    id: 'enq-1',
    name: 'Devika Chitale',
    phone: '+91 98234 55102',
    area: 'Kothrud',
    courseId: 'car-licence',
    stage: 'new',
    source: 'WhatsApp',
    womanInstructor: true,
    homePickup: true,
    note: 'Prefers 7 AM morning batch before office.',
    createdAt: '2026-12-23',
  },
  {
    id: 'enq-2',
    name: 'Pranav Sawant',
    phone: '+91 97651 22980',
    area: 'Baner',
    courseId: 'two-wheeler',
    stage: 'new',
    source: 'Walk-in',
    womanInstructor: false,
    homePickup: false,
    note: 'Wants gearless Activa lessons over weekends.',
    createdAt: '2026-12-22',
  },
  {
    id: 'enq-3',
    name: 'Shruti Kulkarni',
    phone: '+91 98501 88432',
    area: 'Aundh',
    courseId: 'car-learner',
    stage: 'trial',
    source: 'Google Maps',
    womanInstructor: true,
    homePickup: true,
    note: 'Trial scheduled with Priya Joshi (i20) tomorrow 8 AM.',
    createdAt: '2026-12-21',
  },
  {
    id: 'enq-4',
    name: 'Harshal Gaikwad',
    phone: '+91 99220 71234',
    area: 'Wakad',
    courseId: 'refresher',
    stage: 'trial',
    source: 'Referral',
    womanInstructor: false,
    homePickup: true,
    note: 'Already has DL — wants 2 hr highway refresher.',
    createdAt: '2026-12-20',
  },
  {
    id: 'enq-5',
    name: 'Manasi Joshi',
    phone: '+91 98229 33110',
    area: 'Deccan Gymkhana',
    courseId: 'car-licence',
    stage: 'followup',
    source: 'Instagram',
    womanInstructor: true,
    homePickup: true,
    note: 'Checking Aadhaar address update before paying ₹7,500.',
    createdAt: '2026-12-19',
  },
  {
    id: 'enq-6',
    name: 'Aarav Kulkarni',
    phone: '+91 98230 44120',
    area: 'Kothrud',
    courseId: 'car-licence',
    stage: 'enrolled',
    source: 'Walk-in',
    womanInstructor: false,
    homePickup: true,
    note: 'Converted to Car + Licence batch.',
    createdAt: '2026-11-14',
  },
];

const DEFAULT_INVOICES = [
  {
    id: 'inv-1',
    invoiceNo: 'FG-2026-1084',
    date: '2026-11-18',
    learnerId: 'lrn-1',
    learnerName: 'Aarav Kulkarni',
    description: 'Car + Licence Package (Instalment 1 of 2)',
    baseAmount: 6355.93,
    cgst: 572.03,
    sgst: 572.03,
    totalAmount: 7500,
    method: 'UPI (GPay)',
    status: 'paid',
  },
  {
    id: 'inv-2',
    invoiceNo: 'FG-2026-1091',
    date: '2026-11-05',
    learnerId: 'lrn-2',
    learnerName: 'Ananya Deshpande',
    description: 'Two-Wheeler Course (10 × 30 min)',
    baseAmount: 2966.1,
    cgst: 266.95,
    sgst: 266.95,
    totalAmount: 3500,
    method: 'UPI (PhonePe)',
    status: 'paid',
  },
  {
    id: 'inv-3',
    invoiceNo: 'FG-2026-1112',
    date: '2026-12-14',
    learnerId: 'lrn-2',
    learnerName: 'Ananya Deshpande',
    description: 'Extra Lesson (Evening Figure-8 Track)',
    baseAmount: 381.36,
    cgst: 34.32,
    sgst: 34.32,
    totalAmount: 450,
    method: 'Cash',
    status: 'paid',
  },
  {
    id: 'inv-4',
    invoiceNo: 'FG-2026-1129',
    date: '2026-12-20',
    learnerId: 'lrn-other-2',
    learnerName: 'Pooja Naik',
    description: 'Car + Licence Package (Full)',
    baseAmount: 8898.3,
    cgst: 800.85,
    sgst: 800.85,
    totalAmount: 10500,
    method: 'Card',
    status: 'paid',
  },
  {
    id: 'inv-5',
    invoiceNo: 'FG-2026-1135',
    date: '2026-12-22',
    learnerId: 'lrn-other-6',
    learnerName: 'Neha Bhosale',
    description: 'Refresher Driving (1 Hour)',
    baseAmount: 593.22,
    cgst: 53.39,
    sgst: 53.39,
    totalAmount: 700,
    method: 'UPI',
    status: 'paid',
  },
  {
    id: 'inv-6',
    invoiceNo: 'FG-2026-1140',
    date: '2026-12-30',
    learnerId: 'lrn-1',
    learnerName: 'Aarav Kulkarni',
    description: 'Car + Licence Package (Balance Instalment)',
    baseAmount: 2542.37,
    cgst: 228.81,
    sgst: 228.81,
    totalAmount: 3000,
    method: 'Pending',
    status: 'due',
  },
  {
    id: 'inv-7',
    invoiceNo: 'FG-2026-1102',
    date: '2026-12-10',
    learnerId: 'lrn-other-5',
    learnerName: 'Kedar Patwardhan',
    description: 'Car Learner Package (Balance Due)',
    baseAmount: 2966.1,
    cgst: 266.95,
    sgst: 266.95,
    totalAmount: 3500,
    method: 'Overdue',
    status: 'overdue',
  },
];

const DEFAULT_LICENCES = [
  {
    id: 'lic-1',
    learnerId: 'lrn-1',
    learnerName: 'Aarav Kulkarni',
    phone: '+91 98230 44120',
    rto: 'MH-12 Pune (Sangam Bridge)',
    vehicleClass: 'LMV (Car)',
    stage: 'll_applied', // ll_pending | ll_applied | ll_active | rto_booked | passed | dispatched
    llNumber: 'Draft MH12-SAR-88412',
    llIssuedDate: null,
    eligibleForTestDate: '2027-01-28',
    rtoSlotDate: null,
    documentsVerified: true,
    note: 'Form 1A & Aadhaar verified. Needs mock test 12/15.',
  },
  {
    id: 'lic-2',
    learnerId: 'lrn-2',
    learnerName: 'Ananya Deshpande',
    phone: '+91 97654 11209',
    rto: 'MH-12 Pune (Sangam Bridge)',
    vehicleClass: 'MCWOG (Scooter)',
    stage: 'll_active',
    llNumber: 'MH12 2026 0052014',
    llIssuedDate: '2026-12-10',
    eligibleForTestDate: '2027-01-10',
    rtoSlotDate: null,
    documentsVerified: true,
    note: '30-day minimum wait ends 10 Jan 2027.',
  },
  {
    id: 'lic-3',
    learnerId: 'lrn-other-2',
    learnerName: 'Pooja Naik',
    phone: '+91 98231 11902',
    rto: 'MH-12 Pune (Sangam Bridge)',
    vehicleClass: 'LMV (Car)',
    stage: 'rto_booked',
    llNumber: 'MH12 2026 0038122',
    llIssuedDate: '2026-11-12',
    eligibleForTestDate: '2026-12-12',
    rtoSlotDate: '2026-12-29 • 10:30 AM',
    documentsVerified: true,
    note: 'Swift MH 12 FG 7734 booked with Priya Joshi.',
  },
  {
    id: 'lic-4',
    learnerId: 'lrn-other-7',
    learnerName: 'Omkar Salunkhe',
    phone: '+91 98902 44019',
    rto: 'MH-14 Pimpri-Chinchwad',
    vehicleClass: 'LMV (Car)',
    stage: 'passed',
    llNumber: 'MH14 2026 0021094',
    llIssuedDate: '2026-10-20',
    eligibleForTestDate: '2026-11-20',
    rtoSlotDate: '2026-12-18 • 09:00 AM',
    documentsVerified: true,
    note: 'Passed 8-track & slope test! Smart card printing.',
  },
  {
    id: 'lic-5',
    learnerId: 'lrn-other-1',
    learnerName: 'Rohan Joshi',
    phone: '+91 97655 66091',
    rto: 'MH-12 Pune (Sangam Bridge)',
    vehicleClass: 'LMV (Car)',
    stage: 'll_pending',
    llNumber: 'Not applied',
    llIssuedDate: null,
    eligibleForTestDate: null,
    rtoSlotDate: null,
    documentsVerified: false,
    note: 'Awaiting Form 1A doctor signature.',
  },
];

const DEFAULT_SETTINGS = {
  schoolName: 'FirstGear Driving School',
  branch: 'Kothrud & Baner, Pune',
  gstin: '27AAACF4921M1Z5',
  rtoCodes: 'MH-12 / MH-14',
  phone: '+91 98220 10045',
  email: 'office@firstgearpune.in',
  openTime: '06:00',
  closeTime: '20:00',
  cancelPenaltyHours: 3,
  gstRatePercent: 18,
  twoWheelerPrice: 3500,
  carLearnerPrice: 7500,
  carLicencePrice: 10500,
  refresherPrice: 700,
  extraLessonPrice: 450,
  homePickupDefault: true,
  womanInstructorEnabled: true,
};

// --- Enquiries API ---
export async function getEnquiries() {
  if (IS_MOCK_MODE) {
    await mockDelay(140);
    return readStore(ENQUIRIES_KEY, DEFAULT_ENQUIRIES);
  }
  const { data } = await apiClient.get('/enquiries');
  return data;
}

export async function createEnquiry(payload) {
  if (IS_MOCK_MODE) {
    await mockDelay(180);
    const list = readStore(ENQUIRIES_KEY, DEFAULT_ENQUIRIES);
    const entry = {
      id: `enq-${Date.now()}`,
      ...payload,
      stage: payload.stage || 'new',
      createdAt: getTodayIST(),
    };
    const updated = [entry, ...list];
    writeStore(ENQUIRIES_KEY, updated);
    return entry;
  }
  const { data } = await apiClient.post('/enquiries', payload);
  return data;
}

export async function updateEnquiryStage(id, stage) {
  if (IS_MOCK_MODE) {
    await mockDelay(120);
    const list = readStore(ENQUIRIES_KEY, DEFAULT_ENQUIRIES);
    const updated = list.map((e) => (e.id === id ? { ...e, stage } : e));
    writeStore(ENQUIRIES_KEY, updated);
    return updated.find((e) => e.id === id);
  }
  const { data } = await apiClient.patch(`/enquiries/${id}`, { stage });
  return data;
}

// --- Full Directory Learners + Enrollment API ---
export async function getAllLearners() {
  if (IS_MOCK_MODE) {
    await mockDelay(150);
    const extras = readStore(LEARNERS_EXTRA_KEY, [
      {
        id: 'lrn-other-1',
        name: 'Rohan Joshi',
        phone: '+91 97655 66091',
        area: 'Kothrud',
        rtoBranch: 'MH-12 Pune (Sangam Bridge)',
        courseId: 'car-learner',
        vehicleType: 'car',
        lessonsTotal: 20,
        lessonsCompleted: 9,
        currentStage: 'lessons',
        feesTotal: 7500,
        feesPaid: 7500,
        feesDue: 0,
        womanInstructorOnly: false,
        homePickupDefault: true,
        preferredInstructorId: 'inst-1',
        skills: { steering: 72, clutch: 61, braking: 74, traffic: 58, parking: 45, slopes: 52 },
      },
      {
        id: 'lrn-other-2',
        name: 'Pooja Naik',
        phone: '+91 98231 11902',
        area: 'Baner',
        rtoBranch: 'MH-12 Pune (Sangam Bridge)',
        courseId: 'car-licence',
        vehicleType: 'car',
        lessonsTotal: 20,
        lessonsCompleted: 14,
        currentStage: 'rto_test',
        feesTotal: 10500,
        feesPaid: 10500,
        feesDue: 0,
        womanInstructorOnly: true,
        homePickupDefault: true,
        preferredInstructorId: 'inst-2',
        skills: { steering: 85, clutch: 80, braking: 83, traffic: 78, parking: 74, slopes: 79 },
      },
      {
        id: 'lrn-other-5',
        name: 'Kedar Patwardhan',
        phone: '+91 98901 30018',
        area: 'Shivajinagar',
        rtoBranch: 'MH-12 Pune (Sangam Bridge)',
        courseId: 'car-learner',
        vehicleType: 'car',
        lessonsTotal: 20,
        lessonsCompleted: 11,
        currentStage: 'lessons',
        feesTotal: 7500,
        feesPaid: 4000,
        feesDue: 3500,
        womanInstructorOnly: false,
        homePickupDefault: false,
        preferredInstructorId: 'inst-3',
        skills: { steering: 66, clutch: 54, braking: 68, traffic: 50, parking: 42, slopes: 48 },
      },
      {
        id: 'lrn-other-6',
        name: 'Neha Bhosale',
        phone: '+91 98239 77012',
        area: 'Aundh',
        rtoBranch: 'MH-12 Pune (Sangam Bridge)',
        courseId: 'refresher',
        vehicleType: 'car',
        lessonsTotal: 1,
        lessonsCompleted: 0,
        currentStage: 'lessons',
        feesTotal: 700,
        feesPaid: 700,
        feesDue: 0,
        womanInstructorOnly: true,
        homePickupDefault: true,
        preferredInstructorId: 'inst-2',
        skills: { steering: 88, clutch: 85, braking: 84, traffic: 76, parking: 70, slopes: 82 },
      },
    ]);
    return [...MOCK_LEARNERS, ...extras];
  }
  const { data } = await apiClient.get('/learners');
  return data;
}

export async function enrollLearner(payload) {
  if (IS_MOCK_MODE) {
    await mockDelay(240);
    const extras = readStore(LEARNERS_EXTRA_KEY, []);
    const newId = `lrn-${Date.now()}`;
    const feesTotal = Number(payload.feesTotal || 0);
    const feesPaid = Number(payload.feesPaid || 0);
    const newLearner = {
      id: newId,
      name: payload.name,
      phone: payload.phone,
      area: payload.area,
      rtoBranch: payload.rtoBranch || 'MH-12 Pune (Sangam Bridge)',
      courseId: payload.courseId,
      vehicleType: payload.courseId === 'two-wheeler' ? 'two-wheeler' : 'car',
      lessonsTotal: Number(payload.lessonsTotal || 20),
      lessonsCompleted: 0,
      currentStage: 'enrolled',
      feesTotal,
      feesPaid,
      feesDue: Math.max(0, feesTotal - feesPaid),
      womanInstructorOnly: Boolean(payload.womanInstructorOnly),
      homePickupDefault: Boolean(payload.homePickupDefault),
      preferredInstructorId: payload.womanInstructorOnly ? 'inst-1' : 'inst-3',
      documents: payload.documents || [],
      signatureDataUrl: payload.signatureDataUrl || null,
      enrolledAt: getTodayIST(),
      skills: { steering: 20, clutch: 20, braking: 20, traffic: 20, parking: 20, slopes: 20 },
    };
    writeStore(LEARNERS_EXTRA_KEY, [newLearner, ...extras]);

    // Auto-issue GST invoice for initial payment
    if (feesPaid > 0) {
      const invoices = readStore(INVOICES_KEY, DEFAULT_INVOICES);
      const base = +(feesPaid / 1.18).toFixed(2);
      const gstHalf = +((feesPaid - base) / 2).toFixed(2);
      writeStore(INVOICES_KEY, [
        {
          id: `inv-${Date.now()}`,
          invoiceNo: `FG-2026-${1141 + invoices.length}`,
          date: getTodayIST(),
          learnerId: newId,
          learnerName: payload.name,
          description: `Enrollment — ${payload.courseName || payload.courseId}`,
          baseAmount: base,
          cgst: gstHalf,
          sgst: gstHalf,
          totalAmount: feesPaid,
          method: payload.paymentMethod || 'UPI',
          status: 'paid',
        },
        ...invoices,
      ]);
    }

    return newLearner;
  }
  const { data } = await apiClient.post('/enrollments', payload);
  return data;
}

// --- Vehicles & Breakdown API ---
export async function getVehiclesFleet() {
  if (IS_MOCK_MODE) {
    await mockDelay(130);
    return {
      vehicles: readStore(VEHICLES_KEY, MOCK_VEHICLES),
      instructors: MOCK_INSTRUCTORS,
      breakdowns: readStore(BREAKDOWNS_KEY, []),
    };
  }
  const { data } = await apiClient.get('/vehicles');
  return data;
}

export async function updateVehicleHealth(vehicleId, health, healthNote) {
  if (IS_MOCK_MODE) {
    await mockDelay(140);
    const list = readStore(VEHICLES_KEY, MOCK_VEHICLES);
    const updated = list.map((v) =>
      v.id === vehicleId ? { ...v, health, healthNote: healthNote ?? v.healthNote } : v
    );
    writeStore(VEHICLES_KEY, updated);
    return updated.find((v) => v.id === vehicleId);
  }
  const { data } = await apiClient.patch(`/vehicles/${vehicleId}`, { health, healthNote });
  return data;
}

export async function reportBreakdown({ vehicleId, instructorName, issue, location }) {
  if (IS_MOCK_MODE) {
    await mockDelay(200);
    const list = readStore(VEHICLES_KEY, MOCK_VEHICLES);
    const vehicle = list.find((v) => v.id === vehicleId) || list[0];
    const updatedVehicles = list.map((v) =>
      v.id === vehicle.id ? { ...v, health: 'issue', healthNote: `BREAKDOWN: ${issue}` } : v
    );
    writeStore(VEHICLES_KEY, updatedVehicles);

    const breakdowns = readStore(BREAKDOWNS_KEY, []);
    const alert = {
      id: `brk-${Date.now()}`,
      vehicleId: vehicle.id,
      plate: vehicle.plate,
      model: vehicle.model,
      instructorName,
      issue,
      location,
      reportedAt: new Date().toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
      }),
      resolved: false,
    };
    writeStore(BREAKDOWNS_KEY, [alert, ...breakdowns]);
    return alert;
  }
  const { data } = await apiClient.post('/breakdowns', { vehicleId, issue, location });
  return data;
}

export async function resolveBreakdown(id) {
  if (IS_MOCK_MODE) {
    await mockDelay(130);
    const breakdowns = readStore(BREAKDOWNS_KEY, []);
    const target = breakdowns.find((b) => b.id === id);
    const updated = breakdowns.map((b) => (b.id === id ? { ...b, resolved: true } : b));
    writeStore(BREAKDOWNS_KEY, updated);
    if (target) {
      await updateVehicleHealth(target.vehicleId, 'good', 'Issue resolved — road ready');
    }
    return updated;
  }
  const { data } = await apiClient.patch(`/breakdowns/${id}/resolve`);
  return data;
}

// --- Licences Tracker API ---
export async function getLicences() {
  if (IS_MOCK_MODE) {
    await mockDelay(140);
    return readStore(LICENCES_KEY, DEFAULT_LICENCES);
  }
  const { data } = await apiClient.get('/licences');
  return data;
}

export async function updateLicenceStage(id, updates) {
  if (IS_MOCK_MODE) {
    await mockDelay(140);
    const list = readStore(LICENCES_KEY, DEFAULT_LICENCES);
    const updated = list.map((l) => (l.id === id ? { ...l, ...updates } : l));
    writeStore(LICENCES_KEY, updated);
    return updated.find((l) => l.id === id);
  }
  const { data } = await apiClient.patch(`/licences/${id}`, updates);
  return data;
}

// --- Invoices & Fees API ---
export async function getInvoices(learnerId = null) {
  if (IS_MOCK_MODE) {
    await mockDelay(140);
    const all = readStore(INVOICES_KEY, DEFAULT_INVOICES);
    return learnerId ? all.filter((i) => i.learnerId === learnerId) : all;
  }
  const { data } = await apiClient.get('/invoices', { params: learnerId ? { learnerId } : {} });
  return data;
}

export async function recordPayment({ learnerId, learnerName, description, totalAmount, method }) {
  if (IS_MOCK_MODE) {
    await mockDelay(200);
    const all = readStore(INVOICES_KEY, DEFAULT_INVOICES);
    const amt = Number(totalAmount);
    const base = +(amt / 1.18).toFixed(2);
    const gstHalf = +((amt - base) / 2).toFixed(2);
    const inv = {
      id: `inv-${Date.now()}`,
      invoiceNo: `FG-2026-${1141 + all.length}`,
      date: getTodayIST(),
      learnerId,
      learnerName,
      description,
      baseAmount: base,
      cgst: gstHalf,
      sgst: gstHalf,
      totalAmount: amt,
      method,
      status: 'paid',
    };
    writeStore(INVOICES_KEY, [inv, ...all]);
    return inv;
  }
  const { data } = await apiClient.post('/invoices', {
    learnerId,
    description,
    totalAmount,
    method,
  });
  return data;
}

export async function markInvoicePaid(invoiceId, method = 'UPI') {
  if (IS_MOCK_MODE) {
    await mockDelay(140);
    const all = readStore(INVOICES_KEY, DEFAULT_INVOICES);
    const updated = all.map((i) =>
      i.id === invoiceId ? { ...i, status: 'paid', method, date: getTodayIST() } : i
    );
    writeStore(INVOICES_KEY, updated);
    return updated.find((i) => i.id === invoiceId);
  }
  const { data } = await apiClient.patch(`/invoices/${invoiceId}/pay`, { method });
  return data;
}

// --- Settings & Mock Test History ---
export async function getSchoolSettings() {
  if (IS_MOCK_MODE) {
    await mockDelay(100);
    return readStore(SETTINGS_KEY, DEFAULT_SETTINGS);
  }
  const { data } = await apiClient.get('/settings');
  return data;
}

export async function saveSchoolSettings(settings) {
  if (IS_MOCK_MODE) {
    await mockDelay(180);
    writeStore(SETTINGS_KEY, settings);
    return settings;
  }
  const { data } = await apiClient.put('/settings', settings);
  return data;
}

export function getMockTestHistory() {
  return readStore(MOCK_TEST_HISTORY_KEY, [
    { id: 'mt-1', date: '2026-12-18', score: 13, total: 15, passed: true },
    { id: 'mt-2', date: '2026-12-11', score: 10, total: 15, passed: true },
  ]);
}

export function saveMockTestResult(result) {
  const history = getMockTestHistory();
  const next = [{ id: `mt-${Date.now()}`, date: getTodayIST(), ...result }, ...history].slice(0, 8);
  writeStore(MOCK_TEST_HISTORY_KEY, next);
  return next;
}
