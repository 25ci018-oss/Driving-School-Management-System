import { apiClient, IS_MOCK_MODE, mockDelay } from './client';
import { getInvoices, getVehiclesFleet, getEnquiries, getLicences } from './operationsApi';
import { loadMockLessons } from './mockData';
import { getTodayIST } from '../utils/format';

export async function getOwnerReport(period = 'month') {
  if (IS_MOCK_MODE) {
    await mockDelay(180);
    const [invoices, fleet, enquiries, licences] = await Promise.all([
      getInvoices(),
      getVehiclesFleet(),
      getEnquiries(),
      getLicences(),
    ]);
    const allLessons = loadMockLessons();
    const today = getTodayIST();
    const todayLessons = allLessons.filter((l) => l.date === today && l.status !== 'cancelled');

    const totalEarned = invoices
      .filter((i) => i.status === 'paid')
      .reduce((s, i) => s + Number(i.totalAmount), 0);
    const totalDue = invoices
      .filter((i) => i.status === 'due' || i.status === 'overdue')
      .reduce((s, i) => s + Number(i.totalAmount), 0);
    const overdueCount = invoices.filter((i) => i.status === 'overdue').length;
    const issueVehicles = fleet.vehicles.filter((v) => v.health === 'issue').length;
    const activeBreakdowns = fleet.breakdowns.filter((b) => !b.resolved);

    // Period-scaled breakdown for crisp charts & CSV/PDF exports
    const datasets = {
      today: {
        label: 'Today (IST)',
        earned: 4200,
        due: 3000,
        atRisk: overdueCount * 3500 + issueVehicles * 0,
        lessonsCount: todayLessons.length,
        enquiriesCount: enquiries.filter((e) => e.stage === 'new').length,
        passRate: 92,
        series: [
          { label: '6–9 AM', revenue: 1400, lessons: 4 },
          { label: '9–12 PM', revenue: 1050, lessons: 3 },
          { label: '12–4 PM', revenue: 700, lessons: 2 },
          { label: '4–8 PM', revenue: 1050, lessons: 3 },
        ],
        rows: [
          { item: 'Car Learner (20×45m)', count: 4, amount: 1500, status: 'Active' },
          { item: 'Car + Licence (20×45m)', count: 5, amount: 1900, status: 'Active' },
          { item: 'Two-Wheeler (10×30m)', count: 2, amount: 350, status: 'Active' },
          { item: 'Refresher / Extra', count: 1, amount: 450, status: 'Collected' },
        ],
      },
      week: {
        label: 'This Week',
        earned: 24850,
        due: totalDue,
        atRisk: 3500,
        lessonsCount: 68,
        enquiriesCount: 11,
        passRate: 91,
        series: [
          { label: 'Mon', revenue: 3900, lessons: 11 },
          { label: 'Tue', revenue: 4200, lessons: 12 },
          { label: 'Wed', revenue: 3150, lessons: 9 },
          { label: 'Thu', revenue: 4800, lessons: 13 },
          { label: 'Fri', revenue: 4500, lessons: 12 },
          { label: 'Sat', revenue: 4300, lessons: 11 },
        ],
        rows: [
          { item: 'Car + Licence enrollments', count: 2, amount: 15000, status: 'Paid / Part' },
          { item: 'Car Learner enrollments', count: 1, amount: 7500, status: 'Paid' },
          { item: 'Refresher sessions (₹700)', count: 2, amount: 1400, status: 'Collected' },
          { item: 'Extra lessons (₹450)', count: 2, amount: 900, status: 'Collected' },
        ],
      },
      month: {
        label: 'December 2026',
        earned: Math.max(89450, totalEarned * 3),
        due: totalDue,
        atRisk: 3500,
        lessonsCount: 284,
        enquiriesCount: enquiries.length + 28,
        passRate: 93,
        series: [
          { label: 'Wk 1', revenue: 21400, lessons: 66 },
          { label: 'Wk 2', revenue: 23800, lessons: 74 },
          { label: 'Wk 3', revenue: 24850, lessons: 76 },
          { label: 'Wk 4', revenue: 19400, lessons: 68 },
        ],
        rows: [
          { item: 'Car + Licence (₹10,500)', count: 5, amount: 46500, status: '6k balance due' },
          { item: 'Car Learner (₹7,500)', count: 4, amount: 26500, status: '3.5k overdue' },
          { item: 'Two-Wheeler (₹3,500)', count: 3, amount: 10500, status: 'Cleared' },
          { item: 'Refresher (₹700/hr)', count: 5, amount: 3500, status: 'Cleared' },
          { item: 'Extra lessons (₹450)', count: 5, amount: 2250, status: 'Cleared' },
        ],
      },
    };

    const chosen = datasets[period] || datasets.month;

    return {
      period,
      ...chosen,
      overdueCount,
      issueVehicles,
      activeBreakdowns,
      pendingLicences: licences.filter((l) => l.stage !== 'dispatched').length,
      openEnquiries: enquiries.filter((e) => e.stage !== 'enrolled').length,
    };
  }

  const { data } = await apiClient.get('/reports', { params: { period } });
  return data;
}
