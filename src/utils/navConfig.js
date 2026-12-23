import {
  BarChart3,
  BookOpen,
  Calendar,
  Car,
  ClipboardCheck,
  FilePlus2,
  FileText,
  Gauge,
  Home,
  IndianRupee,
  Receipt,
  Settings,
  ShieldCheck,
  Users,
  UserCheck,
} from 'lucide-react';

export const ROLE_LABELS = {
  learner: 'Learner',
  office: 'Office Desk',
  instructor: 'Instructor',
  parent: 'Parent',
  owner: 'Owner',
};

export function getNavItemsForRole(role) {
  switch (role) {
    case 'learner':
      return [
        { to: '/learner', label: 'My Road', icon: Home, end: true },
        { to: '/learner/schedule', label: 'Book', icon: Calendar },
        { to: '/learner/mock-test', label: 'Signs', icon: BookOpen },
        { to: '/learner/bills', label: 'Bills', icon: Receipt },
      ];
    case 'office':
      return [
        { to: '/office/schedule', label: 'Schedule', icon: Calendar },
        { to: '/office/enquiries', label: 'Enquiries', icon: Users },
        { to: '/office/learners', label: 'Learners', icon: UserCheck },
        { to: '/office/vehicles', label: 'Vehicles', icon: Car },
        { to: '/office/fees', label: 'Fees', icon: IndianRupee },
      ];
    case 'instructor':
      return [
        { to: '/instructor', label: 'Today', icon: Home, end: true },
        { to: '/instructor/notes', label: 'Skill Dials', icon: Gauge },
        { to: '/instructor/schedule', label: 'Lanes', icon: Calendar },
      ];
    case 'parent':
      return [
        { to: '/parent', label: 'Progress', icon: Home, end: true },
        { to: '/parent/payments', label: 'Payments', icon: IndianRupee },
      ];
    case 'owner':
      return [
        { to: '/owner', label: 'Overview', icon: BarChart3, end: true },
        { to: '/office/schedule', label: 'Schedule', icon: Calendar },
        { to: '/office/learners', label: 'Learners', icon: ClipboardCheck },
        { to: '/office/vehicles', label: 'Vehicles', icon: Car },
        { to: '/owner/reports', label: 'Reports', icon: FileText },
        { to: '/owner/settings', label: 'Settings', icon: Settings },
      ];
    default:
      return [];
  }
}

export function getSecondaryLinksForRole(role) {
  if (role === 'office') {
    return [
      { to: '/office/enroll', label: 'Enroll Learner', icon: FilePlus2 },
      { to: '/office/licences', label: 'Licence Tracker', icon: ShieldCheck },
    ];
  }
  if (role === 'owner') {
    return [
      { to: '/office/enquiries', label: 'Enquiries', icon: Users },
      { to: '/office/enroll', label: 'Enroll Learner', icon: FilePlus2 },
      { to: '/office/licences', label: 'Licence Tracker', icon: ShieldCheck },
      { to: '/office/fees', label: 'Fees & GST', icon: IndianRupee },
    ];
  }
  return [];
}
