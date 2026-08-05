/**
 * Presentation-ready demo data for the executive dashboard.
 *
 * The dashboard's live stats card still reads real numbers from
 * `/dashboard/stats`. Everything here backs the analytics/widgets sections
 * that have no backend endpoint yet — swap each export for a real query
 * once those endpoints exist; shapes are kept close to what the API would
 * plausibly return so that swap stays small.
 */

export type CompanyStatus = 'ACTIVE' | 'ONBOARDING' | 'AT_RISK';

export interface MockCompany {
  id: string;
  name: string;
  domain: string;
  employees: number;
  logoInitials: string;
  logoAccent: 'series-1' | 'series-2' | 'series-3' | 'series-4' | 'series-5' | 'series-7';
  attendancePct: number;
  monthlyPayroll: number;
  openPositions: number;
  departmentCount: number;
  growthPct: number;
  retentionPct: number;
  status: CompanyStatus;
  industry: string;
}

export const MOCK_COMPANIES: MockCompany[] = [
  {
    id: 'acme', name: 'Acme Corp', domain: 'acme.com', employees: 184, logoInitials: 'AC', logoAccent: 'series-1',
    attendancePct: 96.4, monthlyPayroll: 1372000, openPositions: 8, departmentCount: 9, growthPct: 8.4, retentionPct: 94.2,
    status: 'ACTIVE', industry: 'Software',
  },
  {
    id: 'globex', name: 'Globex Industries', domain: 'globex.com', employees: 96, logoInitials: 'GI', logoAccent: 'series-2',
    attendancePct: 93.1, monthlyPayroll: 687000, openPositions: 5, departmentCount: 6, growthPct: 12.9, retentionPct: 89.6,
    status: 'ACTIVE', industry: 'Manufacturing',
  },
  {
    id: 'initech', name: 'Initech Solutions', domain: 'initech.com', employees: 73, logoInitials: 'IS', logoAccent: 'series-3',
    attendancePct: 91.8, monthlyPayroll: 521000, openPositions: 3, departmentCount: 5, growthPct: 3.1, retentionPct: 91.0,
    status: 'ACTIVE', industry: 'Finance',
  },
  {
    id: 'umbrella', name: 'Umbrella Health', domain: 'umbrella.com', employees: 58, logoInitials: 'UH', logoAccent: 'series-4',
    attendancePct: 97.2, monthlyPayroll: 468000, openPositions: 2, departmentCount: 4, growthPct: -1.8, retentionPct: 96.8,
    status: 'AT_RISK', industry: 'Healthcare',
  },
  {
    id: 'stark', name: 'Stark Dynamics', domain: 'starkdynamics.com', employees: 61, logoInitials: 'SD', logoAccent: 'series-5',
    attendancePct: 94.6, monthlyPayroll: 512000, openPositions: 2, departmentCount: 5, growthPct: 22.4, retentionPct: 88.3,
    status: 'ONBOARDING', industry: 'R&D',
  },
  {
    id: 'wayne', name: 'Wayne Enterprises', domain: 'wayne.com', employees: 44, logoInitials: 'WE', logoAccent: 'series-7',
    attendancePct: 95.9, monthlyPayroll: 382500, openPositions: 1, departmentCount: 4, growthPct: 5.7, retentionPct: 93.5,
    status: 'ACTIVE', industry: 'Real Estate',
  },
];

export const TOTAL_MOCK_EMPLOYEES = MOCK_COMPANIES.reduce((sum, c) => sum + c.employees, 0);
export const AVG_ATTENDANCE_PCT =
  MOCK_COMPANIES.reduce((sum, c) => sum + c.attendancePct * c.employees, 0) / TOTAL_MOCK_EMPLOYEES;
export const TOTAL_OPEN_POSITIONS = MOCK_COMPANIES.reduce((sum, c) => sum + c.openPositions, 0);
export const AVG_RETENTION_PCT =
  MOCK_COMPANIES.reduce((sum, c) => sum + c.retentionPct * c.employees, 0) / TOTAL_MOCK_EMPLOYEES;
export const AVG_ATTRITION_PCT = 100 - AVG_RETENTION_PCT;

export interface TrendPoint {
  label: string;
  value: number;
}

/** Headcount over the trailing 12 months, platform-wide. */
export const EMPLOYEE_GROWTH: TrendPoint[] = [
  { label: 'Sep', value: 402 },
  { label: 'Oct', value: 411 },
  { label: 'Nov', value: 419 },
  { label: 'Dec', value: 423 },
  { label: 'Jan', value: 431 },
  { label: 'Feb', value: 438 },
  { label: 'Mar', value: 447 },
  { label: 'Apr', value: 458 },
  { label: 'May', value: 464 },
  { label: 'Jun', value: 472 },
  { label: 'Jul', value: 500 },
  { label: 'Aug', value: 516 },
];

/** Attendance rate (% present) over the trailing 14 working days. */
export const ATTENDANCE_TREND: TrendPoint[] = [
  { label: 'Jul 21', value: 94.1 },
  { label: 'Jul 22', value: 95.3 },
  { label: 'Jul 23', value: 93.8 },
  { label: 'Jul 24', value: 96.2 },
  { label: 'Jul 25', value: 92.6 },
  { label: 'Jul 28', value: 95.9 },
  { label: 'Jul 29', value: 96.7 },
  { label: 'Jul 30', value: 94.4 },
  { label: 'Jul 31', value: 95.1 },
  { label: 'Aug 1', value: 97.0 },
  { label: 'Aug 4', value: 96.3 },
  { label: 'Aug 5', value: 95.8 },
];

export interface HiringStage {
  stage: string;
  count: number;
}

export const HIRING_FUNNEL: HiringStage[] = [
  { stage: 'Applied', count: 248 },
  { stage: 'Screening', count: 142 },
  { stage: 'Interviewing', count: 67 },
  { stage: 'Offered', count: 21 },
  { stage: 'Hired', count: 14 },
];

/** New hires made per month, trailing 6 months, platform-wide. */
export const HIRING_GROWTH: TrendPoint[] = [
  { label: 'Mar', value: 9 },
  { label: 'Apr', value: 11 },
  { label: 'May', value: 8 },
  { label: 'Jun', value: 14 },
  { label: 'Jul', value: 18 },
  { label: 'Aug', value: 14 },
];

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  company: string;
  timestamp: string;
  kind: 'hire' | 'leave' | 'payroll' | 'department' | 'candidate' | 'exit' | 'company';
}

export const RECENT_ACTIVITY: ActivityItem[] = [
  { id: 'a1', actor: 'Priya Nair', action: 'approved leave request for', target: 'Marcus Webb', company: 'Acme Corp', timestamp: '8 minutes ago', kind: 'leave' },
  { id: 'a2', actor: 'System', action: 'processed payroll for', target: 'August 2026', company: 'Globex Industries', timestamp: '42 minutes ago', kind: 'payroll' },
  { id: 'a3', actor: 'Daniel Ferreira', action: 'moved candidate', target: 'Aisha Khan to Interviewing', company: 'Initech Solutions', timestamp: '1 hour ago', kind: 'candidate' },
  { id: 'a4', actor: 'HR Bot', action: 'onboarded', target: 'Elena Popescu as Product Designer', company: 'Acme Corp', timestamp: '3 hours ago', kind: 'hire' },
  { id: 'a5', actor: 'Tom Bakker', action: 'created department', target: 'Platform Engineering', company: 'Stark Dynamics', timestamp: '5 hours ago', kind: 'department' },
  { id: 'a6', actor: 'Wanjiru Kamau', action: 'rejected leave request for', target: 'Sofia Reyes', company: 'Wayne Enterprises', timestamp: 'Yesterday', kind: 'leave' },
  { id: 'a7', actor: 'HR Bot', action: 'processed exit for', target: 'Owen Fitzgerald', company: 'Umbrella Health', timestamp: 'Yesterday', kind: 'exit' },
  { id: 'a8', actor: 'Super Admin', action: 'onboarded new company', target: 'Stark Dynamics', company: 'Platform', timestamp: '2 days ago', kind: 'company' },
];

export interface ExecutiveInsight {
  id: string;
  headline: string;
  detail: string;
  company: string;
  tone: 'positive' | 'warning' | 'neutral';
}

/**
 * Narrative, AI-style summaries surfaced above the raw metrics. Generated
 * from the same mock company data above, phrased as observations rather
 * than dashboards — this is what "SwiftDesk attendance increased by 4%"
 * style copy looks like once tied to real numbers instead of being freeform.
 */
export const EXECUTIVE_INSIGHTS: ExecutiveInsight[] = [
  {
    id: 'i1',
    headline: 'Stark Dynamics is your fastest-growing company',
    detail: 'Headcount is up 22.4% this quarter, outpacing every other company on the platform.',
    company: 'Stark Dynamics',
    tone: 'positive',
  },
  {
    id: 'i2',
    headline: 'Umbrella Health has the platform’s highest retention',
    detail: '96.8% retention over the trailing 12 months, well above the 91.9% platform average.',
    company: 'Umbrella Health',
    tone: 'positive',
  },
  {
    id: 'i3',
    headline: 'Globex Industries hired 12 employees this month',
    detail: 'The fastest hiring pace of any company this quarter, concentrated in Manufacturing roles.',
    company: 'Globex Industries',
    tone: 'positive',
  },
  {
    id: 'i4',
    headline: 'Umbrella Health headcount contracted 1.8%',
    detail: 'The only company shrinking this quarter despite its strong retention — worth a check-in with their HR lead.',
    company: 'Umbrella Health',
    tone: 'warning',
  },
  {
    id: 'i5',
    headline: 'Initech Solutions attendance dipped below 92%',
    detail: 'Down from 94.1% last month — the lowest attendance rate on the platform.',
    company: 'Initech Solutions',
    tone: 'warning',
  },
];

export interface ApprovalItem {
  id: string;
  employeeName: string;
  employeeInitials: string;
  type: string;
  detail: string;
  company: string;
  submittedAgo: string;
}

export const PENDING_APPROVALS: ApprovalItem[] = [
  { id: 'p1', employeeName: 'Marcus Webb', employeeInitials: 'MW', type: 'Annual leave', detail: 'Aug 18 – Aug 22 (5 days)', company: 'Acme Corp', submittedAgo: '2h ago' },
  { id: 'p2', employeeName: 'Sofia Reyes', employeeInitials: 'SR', type: 'Sick leave', detail: 'Aug 6 – Aug 7 (2 days)', company: 'Wayne Enterprises', submittedAgo: '5h ago' },
  { id: 'p3', employeeName: 'Kenji Watanabe', employeeInitials: 'KW', type: 'Payroll adjustment', detail: 'Bonus correction, $1,200', company: 'Globex Industries', submittedAgo: '1d ago' },
  { id: 'p4', employeeName: 'Amara Chukwu', employeeInitials: 'AC', type: 'Casual leave', detail: 'Aug 12 (1 day)', company: 'Initech Solutions', submittedAgo: '1d ago' },
];

export interface NewHire {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  startDate: string;
}

export const NEW_HIRES: NewHire[] = [
  { id: 'n1', name: 'Elena Popescu', initials: 'EP', role: 'Product Designer', company: 'Acme Corp', startDate: 'Aug 4, 2026' },
  { id: 'n2', name: 'Rajesh Iyer', initials: 'RI', role: 'Backend Engineer', company: 'Globex Industries', startDate: 'Aug 1, 2026' },
  { id: 'n3', name: 'Chloe Bergström', initials: 'CB', role: 'Talent Partner', company: 'Umbrella Health', startDate: 'Jul 28, 2026' },
  { id: 'n4', name: 'Diego Alves', initials: 'DA', role: 'Sales Manager', company: 'Stark Dynamics', startDate: 'Jul 25, 2026' },
];

export interface Birthday {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  date: string;
  isToday: boolean;
}

export const UPCOMING_BIRTHDAYS: Birthday[] = [
  { id: 'b1', name: 'Fatima Al-Sayed', initials: 'FA', role: 'HR Manager', company: 'Acme Corp', date: 'Today', isToday: true },
  { id: 'b2', name: 'Lucas Bianchi', initials: 'LB', role: 'DevOps Engineer', company: 'Wayne Enterprises', date: 'Aug 7', isToday: false },
  { id: 'b3', name: 'Yuki Tanaka', initials: 'YT', role: 'Finance Analyst', company: 'Initech Solutions', date: 'Aug 9', isToday: false },
  { id: 'b4', name: 'Nadia Rahman', initials: 'NR', role: 'Marketing Lead', company: 'Globex Industries', date: 'Aug 11', isToday: false },
];

export interface Notification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
  kind: 'approval' | 'system' | 'reminder';
}

export const NOTIFICATIONS: Notification[] = [
  { id: 'note1', title: '4 leave requests awaiting approval', detail: 'Across 3 companies', timestamp: '10m ago', read: false, kind: 'approval' },
  { id: 'note2', title: 'August payroll run completed', detail: 'Globex Industries — 96 payslips processed', timestamp: '1h ago', read: false, kind: 'system' },
  { id: 'note3', title: 'Onboarding reminder', detail: 'Elena Popescu starts Monday', timestamp: '3h ago', read: false, kind: 'reminder' },
  { id: 'note4', title: 'Weekly attendance report ready', detail: 'Platform-wide summary', timestamp: 'Yesterday', read: true, kind: 'system' },
  { id: 'note5', title: 'New candidate applied', detail: 'Aisha Khan — Senior Engineer, Initech', timestamp: 'Yesterday', read: true, kind: 'approval' },
];

export interface KpiTrend {
  label: string;
  value: string;
  delta: number;
  deltaLabel: string;
  isGoodDirection: boolean;
}

/** Payroll snapshot for the current month, platform-wide. */
export const PAYROLL_SNAPSHOT = {
  totalDisbursed: 3842500,
  monthYear: 'August 2026',
  headcountPaid: 516,
  avgSalary: 7447,
};
