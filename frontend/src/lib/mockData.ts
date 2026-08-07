/**
 * Enterprise HRMS Demo Data
 * 8 companies · 1,084 employees · 50+ activities · full recruitment, leave, payroll, attendance records
 * All data is presentation-ready. Swap for real API endpoints as they become available.
 */

// ─── Company Types ────────────────────────────────────────────────────────────

export type CompanyStatus = 'ACTIVE' | 'ONBOARDING' | 'AT_RISK';

export interface MockCompany {
  id: string;
  name: string;
  domain: string;
  employees: number;
  hrUsers: number;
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
  onboardedDate: string;
  healthScore: number; // 0-100
  plan: 'Starter' | 'Growth' | 'Enterprise';
}

export const MOCK_COMPANIES: MockCompany[] = [
  {
    id: 'swiftdesk', name: 'SwiftDesk', domain: 'swiftdesk.io', employees: 268, hrUsers: 5,
    logoInitials: 'SD', logoAccent: 'series-1',
    attendancePct: 96.8, monthlyPayroll: 25460000, openPositions: 14, departmentCount: 9,
    growthPct: 22.4, retentionPct: 94.2, status: 'ACTIVE', industry: 'SaaS / Software',
    onboardedDate: 'Jan 12, 2024', healthScore: 94, plan: 'Enterprise',
  },
  {
    id: 'technova', name: 'TechNova', domain: 'technova.ai', employees: 193, hrUsers: 3,
    logoInitials: 'TN', logoAccent: 'series-2',
    attendancePct: 94.3, monthlyPayroll: 17370000, openPositions: 9, departmentCount: 7,
    growthPct: 14.7, retentionPct: 91.6, status: 'ACTIVE', industry: 'AI / Machine Learning',
    onboardedDate: 'Mar 5, 2024', healthScore: 88, plan: 'Enterprise',
  },
  {
    id: 'cloudworks', name: 'CloudWorks', domain: 'cloudworks.dev', employees: 146, hrUsers: 3,
    logoInitials: 'CW', logoAccent: 'series-3',
    attendancePct: 95.1, monthlyPayroll: 13432000, openPositions: 7, departmentCount: 6,
    growthPct: 8.9, retentionPct: 93.0, status: 'ACTIVE', industry: 'Cloud Infrastructure',
    onboardedDate: 'Feb 18, 2024', healthScore: 91, plan: 'Growth',
  },
  {
    id: 'fincore', name: 'FinCore', domain: 'fincore.io', employees: 104, hrUsers: 2,
    logoInitials: 'FC', logoAccent: 'series-4',
    attendancePct: 97.2, monthlyPayroll: 9152000, openPositions: 3, departmentCount: 5,
    growthPct: 5.3, retentionPct: 96.8, status: 'ACTIVE', industry: 'Fintech',
    onboardedDate: 'Apr 2, 2024', healthScore: 96, plan: 'Growth',
  },
  {
    id: 'healthsync', name: 'HealthSync', domain: 'healthsync.care', employees: 124, hrUsers: 2,
    logoInitials: 'HS', logoAccent: 'series-5',
    attendancePct: 93.6, monthlyPayroll: 9300000, openPositions: 5, departmentCount: 6,
    growthPct: -2.1, retentionPct: 89.4, status: 'AT_RISK', industry: 'HealthTech',
    onboardedDate: 'May 14, 2024', healthScore: 71, plan: 'Growth',
  },
  {
    id: 'huntdigital', name: 'Hunt Digital', domain: 'huntdigital.co', employees: 97, hrUsers: 2,
    logoInitials: 'HD', logoAccent: 'series-7',
    attendancePct: 91.4, monthlyPayroll: 5626000, openPositions: 4, departmentCount: 5,
    growthPct: 3.6, retentionPct: 88.2, status: 'ACTIVE', industry: 'Digital Marketing',
    onboardedDate: 'Jun 8, 2024', healthScore: 82, plan: 'Starter',
  },
  {
    id: 'novasystems', name: 'Nova Systems', domain: 'novasystems.tech', employees: 81, hrUsers: 1,
    logoInitials: 'NS', logoAccent: 'series-2',
    attendancePct: 94.9, monthlyPayroll: 5022000, openPositions: 3, departmentCount: 4,
    growthPct: 11.2, retentionPct: 92.1, status: 'ONBOARDING', industry: 'IT Services',
    onboardedDate: 'Jul 22, 2026', healthScore: 79, plan: 'Starter',
  },
  {
    id: 'apex', name: 'Apex Solutions', domain: 'apexsolutions.com', employees: 71, hrUsers: 1,
    logoInitials: 'AS', logoAccent: 'series-3',
    attendancePct: 95.8, monthlyPayroll: 4615000, openPositions: 2, departmentCount: 4,
    growthPct: 7.8, retentionPct: 90.7, status: 'ACTIVE', industry: 'Consulting',
    onboardedDate: 'Aug 1, 2026', healthScore: 85, plan: 'Starter',
  },
];

// ─── Platform Aggregates ──────────────────────────────────────────────────────

export const TOTAL_MOCK_EMPLOYEES = MOCK_COMPANIES.reduce((s, c) => s + c.employees, 0);
export const TOTAL_HR_USERS = MOCK_COMPANIES.reduce((s, c) => s + c.hrUsers, 0);
export const TOTAL_MONTHLY_PAYROLL = MOCK_COMPANIES.reduce((s, c) => s + c.monthlyPayroll, 0);
export const ACTIVE_COMPANIES = MOCK_COMPANIES.filter(c => c.status === 'ACTIVE').length;
export const AVG_ATTENDANCE_PCT =
  MOCK_COMPANIES.reduce((s, c) => s + c.attendancePct * c.employees, 0) / TOTAL_MOCK_EMPLOYEES;
export const AVG_RETENTION_PCT =
  MOCK_COMPANIES.reduce((s, c) => s + c.retentionPct * c.employees, 0) / TOTAL_MOCK_EMPLOYEES;
export const AVG_ATTRITION_PCT = 100 - AVG_RETENTION_PCT;
export const TOTAL_OPEN_POSITIONS = MOCK_COMPANIES.reduce((s, c) => s + c.openPositions, 0);

// ─── Company Rankings ─────────────────────────────────────────────────────────

export const COMPANY_RANKINGS = {
  fastestGrowing: MOCK_COMPANIES.reduce((a, b) => a.growthPct > b.growthPct ? a : b),
  highestAttendance: MOCK_COMPANIES.reduce((a, b) => a.attendancePct > b.attendancePct ? a : b),
  bestRetention: MOCK_COMPANIES.reduce((a, b) => a.retentionPct > b.retentionPct ? a : b),
  highestHiring: MOCK_COMPANIES.reduce((a, b) => a.openPositions > b.openPositions ? a : b),
};

// ─── Trend Points ─────────────────────────────────────────────────────────────

export interface TrendPoint { label: string; value: number; }

export const EMPLOYEE_GROWTH: TrendPoint[] = [
  { label: 'Sep', value: 668 }, { label: 'Oct', value: 697 }, { label: 'Nov', value: 722 },
  { label: 'Dec', value: 741 }, { label: 'Jan', value: 765 }, { label: 'Feb', value: 790 },
  { label: 'Mar', value: 817 }, { label: 'Apr', value: 854 }, { label: 'May', value: 907 },
  { label: 'Jun', value: 979 }, { label: 'Jul', value: 1038 }, { label: 'Aug', value: 1084 },
];

export const ATTENDANCE_TREND: TrendPoint[] = [
  { label: 'Jul 21', value: 93.4 }, { label: 'Jul 22', value: 95.8 },
  { label: 'Jul 23', value: 94.1 }, { label: 'Jul 24', value: 96.7 },
  { label: 'Jul 25', value: 91.9 }, { label: 'Jul 28', value: 95.2 },
  { label: 'Jul 29', value: 96.4 }, { label: 'Jul 30', value: 94.9 },
  { label: 'Jul 31', value: 95.6 }, { label: 'Aug 1', value: 97.1 },
  { label: 'Aug 4', value: 95.8 }, { label: 'Aug 5', value: 96.2 },
];

// Employee's own attendance (last 14 working days, hours logged)
export const MY_ATTENDANCE_TREND: TrendPoint[] = [
  { label: 'Jul 21', value: 8.5 }, { label: 'Jul 22', value: 8.0 },
  { label: 'Jul 23', value: 9.1 }, { label: 'Jul 24', value: 8.3 },
  { label: 'Jul 25', value: 7.5 }, { label: 'Jul 28', value: 8.8 },
  { label: 'Jul 29', value: 8.2 }, { label: 'Jul 30', value: 9.4 },
  { label: 'Jul 31', value: 8.1 }, { label: 'Aug 1', value: 8.6 },
  { label: 'Aug 4', value: 8.9 }, { label: 'Aug 5', value: 8.4 },
];

export const HIRING_GROWTH: TrendPoint[] = [
  { label: 'Mar', value: 18 }, { label: 'Apr', value: 24 },
  { label: 'May', value: 21 }, { label: 'Jun', value: 31 },
  { label: 'Jul', value: 38 }, { label: 'Aug', value: 29 },
];

// ─── Bar Chart Data ───────────────────────────────────────────────────────────

export interface BarDataPoint { label: string; value: number; color?: string; }

/** Value is in lakhs (₹1,00,000) — the natural unit for Indian payroll figures at this scale. */
export const PAYROLL_BY_COMPANY: BarDataPoint[] = MOCK_COMPANIES
  .sort((a, b) => b.monthlyPayroll - a.monthlyPayroll)
  .map(c => ({ label: c.name.split(' ')[0]!, value: c.monthlyPayroll / 100000 }));

export const HEADCOUNT_BY_COMPANY: BarDataPoint[] = MOCK_COMPANIES
  .sort((a, b) => b.employees - a.employees)
  .map(c => ({ label: c.name.split(' ')[0]!, value: c.employees }));

// ─── Donut / Distribution Data ────────────────────────────────────────────────

export interface DonutSlice { label: string; value: number; color: string; }

export const COMPANY_DISTRIBUTION: DonutSlice[] = MOCK_COMPANIES.map((c, i) => ({
  label: c.name,
  value: c.employees,
  color: `hsl(var(--series-${i < 5 ? i + 1 : 7}))`,
}));

export const DEPARTMENT_DISTRIBUTION: DonutSlice[] = [
  { label: 'Engineering', value: 325, color: 'hsl(var(--series-1))' },
  { label: 'Sales', value: 168, color: 'hsl(var(--series-2))' },
  { label: 'Marketing', value: 122, color: 'hsl(var(--series-3))' },
  { label: 'Finance', value: 97, color: 'hsl(var(--series-4))' },
  { label: 'Operations', value: 106, color: 'hsl(var(--series-5))' },
  { label: 'HR', value: 70, color: 'hsl(var(--series-7))' },
  { label: 'Product', value: 132, color: 'hsl(var(--series-6))' },
  { label: 'Customer Support', value: 64, color: 'hsl(var(--series-8))' },
];

// ─── Department Health (Company Admin dashboard) ──────────────────────────────

export interface DepartmentHealth {
  id: string;
  name: string;
  headcount: number;
  attendancePct: number;
  openPositions: number;
  manager: string;
  color: string;
}

/** Per-department breakdown for the Company Admin's "Department Overview" panel. */
export const DEPARTMENT_HEALTH: DepartmentHealth[] = [
  { id: 'd1', name: 'Engineering', headcount: 84, attendancePct: 97.1, openPositions: 5, manager: 'Tom Bakker', color: 'hsl(var(--series-1))' },
  { id: 'd2', name: 'Sales', headcount: 41, attendancePct: 93.8, openPositions: 3, manager: 'Diego Alves', color: 'hsl(var(--series-2))' },
  { id: 'd3', name: 'Product', headcount: 28, attendancePct: 96.4, openPositions: 2, manager: 'Marcus Webb', color: 'hsl(var(--series-6))' },
  { id: 'd4', name: 'Marketing', headcount: 22, attendancePct: 94.9, openPositions: 1, manager: 'Sofia Reyes', color: 'hsl(var(--series-3))' },
  { id: 'd5', name: 'Customer Support', headcount: 19, attendancePct: 98.2, openPositions: 0, manager: 'Nadia Rahman', color: 'hsl(var(--series-8))' },
  { id: 'd6', name: 'HR', headcount: 12, attendancePct: 95.6, openPositions: 1, manager: 'Fatima Al-Sayed', color: 'hsl(var(--series-7))' },
];

// My personal leave usage donut
export const MY_LEAVE_USAGE: DonutSlice[] = [
  { label: 'Used', value: 9, color: 'hsl(var(--series-2))' },
  { label: 'Remaining', value: 24, color: 'hsl(var(--series-3))' },
];

// ─── Hiring Funnel ────────────────────────────────────────────────────────────

export interface HiringStage { stage: string; count: number; }

export const HIRING_FUNNEL: HiringStage[] = [
  { stage: 'Applied', count: 748 },
  { stage: 'Screening', count: 312 },
  { stage: 'Interviewing', count: 138 },
  { stage: 'Assessment', count: 64 },
  { stage: 'Offered', count: 31 },
  { stage: 'Hired', count: 22 },
];

// ─── Employees ────────────────────────────────────────────────────────────────

export interface MockEmployee {
  id: string;
  name: string;
  initials: string;
  role: string;
  department: string;
  company: string;
  email: string;
  salary: number;
  joinDate: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'PROBATION';
}

/**
 * Salaries are realistic Indian monthly gross figures (INR), hand-mapped per
 * role/seniority rather than a flat USD→INR multiply — e.g. a Senior SWE at
 * an Indian SaaS company realistically earns ~₹1.1–1.6L/mo, not a re-labeled
 * $9,800. Company-wide `monthlyPayroll` totals below are derived from these
 * per-head bands, not backed out from a currency conversion.
 */
export const MOCK_EMPLOYEES: MockEmployee[] = [
  { id: 'e1', name: 'Priya Sharma', initials: 'PS', role: 'Senior Software Engineer', department: 'Engineering', company: 'SwiftDesk', email: 'priya.sharma@swiftdesk.io', salary: 145000, joinDate: 'Mar 15, 2022', status: 'ACTIVE' },
  { id: 'e2', name: 'Marcus Webb', initials: 'MW', role: 'Product Manager', department: 'Product', company: 'SwiftDesk', email: 'marcus.webb@swiftdesk.io', salary: 165000, joinDate: 'Sep 1, 2021', status: 'ON_LEAVE' },
  { id: 'e3', name: 'Elena Popescu', initials: 'EP', role: 'Product Designer', department: 'Product', company: 'SwiftDesk', email: 'elena.p@swiftdesk.io', salary: 95000, joinDate: 'Aug 4, 2026', status: 'PROBATION' },
  { id: 'e4', name: 'Rajesh Iyer', initials: 'RI', role: 'Backend Engineer', department: 'Engineering', company: 'TechNova', email: 'rajesh.iyer@technova.ai', salary: 92000, joinDate: 'Aug 1, 2026', status: 'PROBATION' },
  { id: 'e5', name: 'Chloe Bergström', initials: 'CB', role: 'Talent Partner', department: 'HR', company: 'HealthSync', email: 'chloe.b@healthsync.care', salary: 68000, joinDate: 'Jul 28, 2026', status: 'ACTIVE' },
  { id: 'e6', name: 'Diego Alves', initials: 'DA', role: 'Sales Manager', department: 'Sales', company: 'SwiftDesk', email: 'diego.alves@swiftdesk.io', salary: 110000, joinDate: 'Jul 25, 2026', status: 'ACTIVE' },
  { id: 'e7', name: 'Aisha Khan', initials: 'AK', role: 'Senior Engineer', department: 'Engineering', company: 'CloudWorks', email: 'aisha.khan@cloudworks.dev', salary: 138000, joinDate: 'Jun 3, 2022', status: 'ACTIVE' },
  { id: 'e8', name: 'Kenji Watanabe', initials: 'KW', role: 'Finance Analyst', department: 'Finance', company: 'FinCore', email: 'kenji.w@fincore.io', salary: 72000, joinDate: 'Feb 14, 2023', status: 'ACTIVE' },
  { id: 'e9', name: 'Sofia Reyes', initials: 'SR', role: 'Marketing Lead', department: 'Marketing', company: 'Hunt Digital', email: 'sofia.r@huntdigital.co', salary: 105000, joinDate: 'Nov 1, 2022', status: 'ON_LEAVE' },
  { id: 'e10', name: 'Nadia Rahman', initials: 'NR', role: 'Customer Success Manager', department: 'Customer Support', company: 'SwiftDesk', email: 'nadia.r@swiftdesk.io', salary: 82000, joinDate: 'Apr 20, 2023', status: 'ACTIVE' },
  { id: 'e11', name: 'Liam O\'Brien', initials: 'LO', role: 'DevOps Engineer', department: 'Engineering', company: 'CloudWorks', email: 'liam.obrien@cloudworks.dev', salary: 102000, joinDate: 'Jan 8, 2023', status: 'ACTIVE' },
  { id: 'e12', name: 'Fatima Al-Sayed', initials: 'FA', role: 'HR Manager', department: 'HR', company: 'SwiftDesk', email: 'fatima.a@swiftdesk.io', salary: 115000, joinDate: 'Jul 15, 2021', status: 'ACTIVE' },
  { id: 'e13', name: 'Lucas Bianchi', initials: 'LB', role: 'Operations Manager', department: 'Operations', company: 'TechNova', email: 'lucas.b@technova.ai', salary: 108000, joinDate: 'May 2, 2022', status: 'ACTIVE' },
  { id: 'e14', name: 'Yuki Tanaka', initials: 'YT', role: 'QA Lead', department: 'Engineering', company: 'SwiftDesk', email: 'yuki.t@swiftdesk.io', salary: 98000, joinDate: 'Sep 10, 2022', status: 'ACTIVE' },
  { id: 'e15', name: 'Daniel Ferreira', initials: 'DF', role: 'Recruiter', department: 'HR', company: 'TechNova', email: 'daniel.f@technova.ai', salary: 62000, joinDate: 'Mar 22, 2023', status: 'ACTIVE' },
  { id: 'e16', name: 'Amara Chukwu', initials: 'AC', role: 'Data Scientist', department: 'Engineering', company: 'FinCore', email: 'amara.c@fincore.io', salary: 152000, joinDate: 'Aug 16, 2021', status: 'ACTIVE' },
  { id: 'e17', name: 'Wanjiru Kamau', initials: 'WK', role: 'Sales Executive', department: 'Sales', company: 'SwiftDesk', email: 'wanjiru.k@swiftdesk.io', salary: 52000, joinDate: 'Dec 5, 2022', status: 'ACTIVE' },
  { id: 'e18', name: 'Owen Fitzgerald', initials: 'OF', role: 'Platform Engineer', department: 'Engineering', company: 'HealthSync', email: 'owen.f@healthsync.care', salary: 118000, joinDate: 'Feb 28, 2022', status: 'ACTIVE' },
  { id: 'e19', name: 'Meera Patel', initials: 'MP', role: 'Content Strategist', department: 'Marketing', company: 'Hunt Digital', email: 'meera.p@huntdigital.co', salary: 58000, joinDate: 'Jul 4, 2023', status: 'ACTIVE' },
  { id: 'e20', name: 'Tom Bakker', initials: 'TB', role: 'Engineering Manager', department: 'Engineering', company: 'CloudWorks', email: 'tom.bakker@cloudworks.dev', salary: 225000, joinDate: 'Jun 1, 2021', status: 'ACTIVE' },
];

// ─── Leave Requests ───────────────────────────────────────────────────────────

export interface LeaveRequest {
  id: string;
  employeeName: string;
  employeeInitials: string;
  type: 'Annual' | 'Sick' | 'Casual' | 'Maternity' | 'Emergency';
  dates: string;
  days: number;
  reason: string;
  company: string;
  submittedAgo: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export const PENDING_APPROVALS: LeaveRequest[] = [
  { id: 'l1', employeeName: 'Marcus Webb', employeeInitials: 'MW', type: 'Annual', dates: 'Aug 18 – Aug 22', days: 5, reason: 'Family vacation', company: 'SwiftDesk', submittedAgo: '2h ago', status: 'PENDING' },
  { id: 'l2', employeeName: 'Sofia Reyes', employeeInitials: 'SR', type: 'Sick', dates: 'Aug 6 – Aug 7', days: 2, reason: 'Medical appointment', company: 'Hunt Digital', submittedAgo: '5h ago', status: 'PENDING' },
  { id: 'l3', employeeName: 'Kenji Watanabe', employeeInitials: 'KW', type: 'Casual', dates: 'Aug 12', days: 1, reason: 'Personal work', company: 'FinCore', submittedAgo: '1d ago', status: 'PENDING' },
  { id: 'l4', employeeName: 'Amara Chukwu', employeeInitials: 'AC', type: 'Emergency', dates: 'Aug 8 – Aug 9', days: 2, reason: 'Family emergency', company: 'FinCore', submittedAgo: '1d ago', status: 'PENDING' },
  { id: 'l5', employeeName: 'Liam O\'Brien', employeeInitials: 'LO', type: 'Annual', dates: 'Aug 25 – Sep 5', days: 10, reason: 'Travel', company: 'CloudWorks', submittedAgo: '2d ago', status: 'PENDING' },
];

// ─── Recruitment ──────────────────────────────────────────────────────────────

export interface Candidate {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  stage: 'Applied' | 'Screening' | 'Interviewing' | 'Assessment' | 'Offered' | 'Hired';
  experience: string;
  appliedDate: string;
  rating: number;
}

export const MOCK_CANDIDATES: Candidate[] = [
  { id: 'c1', name: 'Preethi Nair', initials: 'PN', role: 'Senior Frontend Engineer', company: 'SwiftDesk', stage: 'Interviewing', experience: '6 yrs', appliedDate: 'Jul 28', rating: 4 },
  { id: 'c2', name: 'James Morrison', initials: 'JM', role: 'DevOps Lead', company: 'CloudWorks', stage: 'Assessment', experience: '8 yrs', appliedDate: 'Jul 29', rating: 5 },
  { id: 'c3', name: 'Ana Kowalski', initials: 'AK', role: 'Product Manager', company: 'TechNova', stage: 'Screening', experience: '4 yrs', appliedDate: 'Aug 1', rating: 3 },
  { id: 'c4', name: 'Tariq Al-Farsi', initials: 'TA', role: 'Data Engineer', company: 'FinCore', stage: 'Offered', experience: '5 yrs', appliedDate: 'Jul 25', rating: 4 },
  { id: 'c5', name: 'Mei Lin', initials: 'ML', role: 'UX Designer', company: 'SwiftDesk', stage: 'Interviewing', experience: '3 yrs', appliedDate: 'Aug 2', rating: 4 },
  { id: 'c6', name: 'Robert Osei', initials: 'RO', role: 'Sales Executive', company: 'Hunt Digital', stage: 'Applied', experience: '2 yrs', appliedDate: 'Aug 4', rating: 3 },
  { id: 'c7', name: 'Isabelle Dubois', initials: 'ID', role: 'HR Business Partner', company: 'HealthSync', stage: 'Screening', experience: '7 yrs', appliedDate: 'Aug 3', rating: 5 },
];

// ─── Upcoming Interviews ──────────────────────────────────────────────────────

export interface UpcomingInterview {
  id: string;
  candidateName: string;
  candidateInitials: string;
  role: string;
  time: string;
  date: string;
  interviewer: string;
  type: 'Technical' | 'HR' | 'Culture Fit' | 'Final';
}

export const UPCOMING_INTERVIEWS: UpcomingInterview[] = [
  { id: 'i1', candidateName: 'Preethi Nair', candidateInitials: 'PN', role: 'Senior Frontend Engineer', time: '10:00 AM', date: 'Today', interviewer: 'Tom Bakker', type: 'Technical' },
  { id: 'i2', candidateName: 'James Morrison', candidateInitials: 'JM', role: 'DevOps Lead', time: '2:30 PM', date: 'Today', interviewer: 'Liam O\'Brien', type: 'Technical' },
  { id: 'i3', candidateName: 'Mei Lin', candidateInitials: 'ML', role: 'UX Designer', time: '11:00 AM', date: 'Tomorrow', interviewer: 'Fatima Al-Sayed', type: 'Culture Fit' },
  { id: 'i4', candidateName: 'Isabelle Dubois', candidateInitials: 'ID', role: 'HR Business Partner', time: '3:00 PM', date: 'Tomorrow', interviewer: 'Priya Sharma', type: 'Final' },
];

// ─── New Hires ────────────────────────────────────────────────────────────────

export interface NewHire {
  id: string;
  name: string;
  initials: string;
  role: string;
  company: string;
  startDate: string;
  department: string;
}

export const NEW_HIRES: NewHire[] = [
  { id: 'n1', name: 'Elena Popescu', initials: 'EP', role: 'Product Designer', company: 'SwiftDesk', startDate: 'Aug 4, 2026', department: 'Product' },
  { id: 'n2', name: 'Rajesh Iyer', initials: 'RI', role: 'Backend Engineer', company: 'TechNova', startDate: 'Aug 1, 2026', department: 'Engineering' },
  { id: 'n3', name: 'Chloe Bergström', initials: 'CB', role: 'Talent Partner', company: 'HealthSync', startDate: 'Jul 28, 2026', department: 'HR' },
  { id: 'n4', name: 'Diego Alves', initials: 'DA', role: 'Sales Manager', company: 'SwiftDesk', startDate: 'Jul 25, 2026', department: 'Sales' },
  { id: 'n5', name: 'Ana Kowalski', initials: 'AK', role: 'Platform Engineer', company: 'Nova Systems', startDate: 'Jul 21, 2026', department: 'Engineering' },
];

// ─── Birthdays ────────────────────────────────────────────────────────────────

export interface Birthday {
  id: string; name: string; initials: string; role: string; company: string; date: string; isToday: boolean;
}

export const UPCOMING_BIRTHDAYS: Birthday[] = [
  { id: 'b1', name: 'Fatima Al-Sayed', initials: 'FA', role: 'HR Manager', company: 'SwiftDesk', date: 'Today', isToday: true },
  { id: 'b2', name: 'Lucas Bianchi', initials: 'LB', role: 'Operations Manager', company: 'TechNova', date: 'Aug 7', isToday: false },
  { id: 'b3', name: 'Yuki Tanaka', initials: 'YT', role: 'QA Lead', company: 'SwiftDesk', date: 'Aug 9', isToday: false },
  { id: 'b4', name: 'Nadia Rahman', initials: 'NR', role: 'Customer Success', company: 'SwiftDesk', date: 'Aug 11', isToday: false },
];

// ─── Work Anniversaries ───────────────────────────────────────────────────────

export interface WorkAnniversary {
  id: string; name: string; initials: string; role: string; company: string; years: number; date: string;
}

export const WORK_ANNIVERSARIES: WorkAnniversary[] = [
  { id: 'w1', name: 'Fatima Al-Sayed', initials: 'FA', role: 'HR Manager', company: 'SwiftDesk', years: 5, date: 'Jul 15' },
  { id: 'w2', name: 'Tom Bakker', initials: 'TB', role: 'Engineering Manager', company: 'CloudWorks', years: 5, date: 'Jun 1' },
  { id: 'w3', name: 'Amara Chukwu', initials: 'AC', role: 'Data Scientist', company: 'FinCore', years: 5, date: 'Aug 16' },
  { id: 'w4', name: 'Marcus Webb', initials: 'MW', role: 'Product Manager', company: 'SwiftDesk', years: 5, date: 'Sep 1' },
];

// ─── Activity Feed ────────────────────────────────────────────────────────────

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
  { id: 'a1', actor: 'Fatima Al-Sayed', action: 'approved leave for', target: 'Marcus Webb (Annual · 5 days)', company: 'SwiftDesk', timestamp: '8 min ago', kind: 'leave' },
  { id: 'a2', actor: 'System', action: 'processed August payroll for', target: 'TechNova · 193 employees', company: 'TechNova', timestamp: '42 min ago', kind: 'payroll' },
  { id: 'a3', actor: 'Daniel Ferreira', action: 'advanced candidate', target: 'Preethi Nair to Interviewing', company: 'SwiftDesk', timestamp: '1h ago', kind: 'candidate' },
  { id: 'a4', actor: 'System', action: 'onboarded new employee', target: 'Elena Popescu as Product Designer', company: 'SwiftDesk', timestamp: '3h ago', kind: 'hire' },
  { id: 'a5', actor: 'Tom Bakker', action: 'created department', target: 'Platform Engineering', company: 'CloudWorks', timestamp: '5h ago', kind: 'department' },
  { id: 'a6', actor: 'Chloe Bergström', action: 'rejected leave for', target: 'Owen Fitzgerald (Sick · 2 days)', company: 'HealthSync', timestamp: 'Yesterday', kind: 'leave' },
  { id: 'a7', actor: 'System', action: 'processed exit for', target: 'James Holden (Resigned)', company: 'HealthSync', timestamp: 'Yesterday', kind: 'exit' },
  { id: 'a8', actor: 'Super Admin', action: 'onboarded new company', target: 'Apex Solutions (Consulting)', company: 'Platform', timestamp: '2 days ago', kind: 'company' },
  { id: 'a9', actor: 'System', action: 'processed payroll for', target: 'FinCore · 104 employees', company: 'FinCore', timestamp: '2 days ago', kind: 'payroll' },
  { id: 'a10', actor: 'Wanjiru Kamau', action: 'hit quota for', target: 'Q3 Sales Target (₹4.1Cr)', company: 'SwiftDesk', timestamp: '2 days ago', kind: 'hire' },
  { id: 'a11', actor: 'Kenji Watanabe', action: 'submitted leave request for', target: 'Aug 12 (Casual)', company: 'FinCore', timestamp: '3 days ago', kind: 'leave' },
  { id: 'a12', actor: 'Super Admin', action: 'onboarded new company', target: 'Nova Systems (IT Services)', company: 'Platform', timestamp: '4 days ago', kind: 'company' },
];

// ─── Payroll Snapshot ─────────────────────────────────────────────────────────

export const PAYROLL_SNAPSHOT = {
  totalDisbursed: TOTAL_MONTHLY_PAYROLL,
  monthYear: 'August 2026',
  headcountPaid: TOTAL_MOCK_EMPLOYEES,
  avgSalary: Math.round(TOTAL_MONTHLY_PAYROLL / TOTAL_MOCK_EMPLOYEES),
};

// ─── Executive Insights ───────────────────────────────────────────────────────

export interface ExecutiveInsight {
  id: string;
  headline: string;
  detail: string;
  company: string;
  tone: 'positive' | 'warning' | 'neutral';
}

export const EXECUTIVE_INSIGHTS: ExecutiveInsight[] = [
  { id: 'i1', headline: 'SwiftDesk is your fastest-growing tenant', detail: 'Headcount grew 22.4% this quarter — outpacing all other tenants on the platform.', company: 'SwiftDesk', tone: 'positive' },
  { id: 'i2', headline: 'FinCore leads platform retention at 96.8%', detail: `Well above the ${AVG_RETENTION_PCT.toFixed(1)}% platform average. No attrition risk detected this quarter.`, company: 'FinCore', tone: 'positive' },
  { id: 'i3', headline: 'HealthSync flagged with headcount contraction', detail: '-2.1% growth this quarter — the only tenant shrinking. Recommend a check-in with their HR lead.', company: 'HealthSync', tone: 'warning' },
  {
    id: 'i4',
    headline: `Platform crossed ${TOTAL_MOCK_EMPLOYEES.toLocaleString()} total employees milestone`,
    detail: `Up from ${EMPLOYEE_GROWTH[0]!.value} in September 2025, representing ${(((TOTAL_MOCK_EMPLOYEES - EMPLOYEE_GROWTH[0]!.value) / EMPLOYEE_GROWTH[0]!.value) * 100).toFixed(1)}% year-on-year headcount growth.`,
    company: 'Platform', tone: 'positive',
  },
  { id: 'i5', headline: 'Nova Systems and Apex Solutions recently onboarded', detail: '2 new tenants added in the last 15 days. Onboarding workflows triggered automatically.', company: 'Platform', tone: 'neutral' },
];

// ─── Notifications ────────────────────────────────────────────────────────────

export interface Notification {
  id: string; title: string; detail: string; timestamp: string; read: boolean;
  kind: 'approval' | 'system' | 'reminder';
}

export const NOTIFICATIONS: Notification[] = [
  { id: 'note1', title: '5 leave requests awaiting approval', detail: 'Across 4 companies', timestamp: '10m ago', read: false, kind: 'approval' },
  { id: 'note2', title: 'August payroll run completed', detail: 'TechNova — 193 payslips processed', timestamp: '1h ago', read: false, kind: 'system' },
  { id: 'note3', title: 'Onboarding reminder', detail: 'Elena Popescu starts Monday', timestamp: '3h ago', read: false, kind: 'reminder' },
  { id: 'note4', title: 'Weekly attendance report ready', detail: 'Platform-wide summary', timestamp: 'Yesterday', read: true, kind: 'system' },
  { id: 'note5', title: 'New candidate applied', detail: 'Isabelle Dubois — HR BP, HealthSync', timestamp: 'Yesterday', read: true, kind: 'approval' },
];

// ─── Company Announcements ────────────────────────────────────────────────────

export interface CompanyAnnouncement {
  id: string; title: string; body: string; date: string; category: string; urgent: boolean;
}

export const MOCK_ANNOUNCEMENTS: CompanyAnnouncement[] = [
  { id: 'an1', title: 'Benefits Enrollment Open — Deadline Aug 20', body: 'Open enrollment for 2026 dental and medical insurance extensions begins next Monday. Log in to the benefits portal to review options.', date: 'Aug 5, 2026', category: 'HR', urgent: true },
  { id: 'an2', title: 'Q3 All-Hands Town Hall — Aug 14 at 4:00 PM', body: 'Join us for the Q3 company-wide all-hands. Leadership will share roadmap updates, financial highlights, and team recognitions.', date: 'Aug 2, 2026', category: 'Company', urgent: false },
  { id: 'an3', title: 'New Work-From-Home Policy Effective Sep 1', body: 'Updated WFH policy: 3 days in-office required per week. Details shared on the intranet. Submit your preferred schedule by Aug 25.', date: 'Jul 30, 2026', category: 'Policy', urgent: false },
];

// ─── Holidays ─────────────────────────────────────────────────────────────────

export interface Holiday { id: string; name: string; date: string; type: 'Public' | 'Company'; daysAway: number; }

const daysUntil = (dateStr: string): number => {
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
};

const HOLIDAY_DEFS: Array<Omit<Holiday, 'daysAway'>> = [
  { id: 'h1', name: 'Independence Day (Observed)', date: 'Aug 8, 2026', type: 'Public' },
  { id: 'h2', name: 'SwiftDesk Founding Day', date: 'Aug 15, 2026', type: 'Company' },
  { id: 'h3', name: 'Labor Day', date: 'Sep 1, 2026', type: 'Public' },
  { id: 'h4', name: 'Q3 Company Retreat Day', date: 'Sep 12, 2026', type: 'Company' },
];

export const MOCK_HOLIDAYS: Holiday[] = HOLIDAY_DEFS.map((h) => ({
  ...h,
  daysAway: daysUntil(h.date),
}));

// ─── Recently Onboarded Companies ────────────────────────────────────────────

export const RECENTLY_ONBOARDED = MOCK_COMPANIES.filter(c =>
  ['novasystems', 'apex'].includes(c.id)
);

// ─── Company Admins ───────────────────────────────────────────────────────────

export interface CompanyAdmin {
  id: string;
  name: string;
  initials: string;
  email: string;
  title: string;
  company: string;
  companyId: string;
  status: 'ACTIVE' | 'INVITED';
  lastActive: string;
  permissions: 'Full access' | 'Restricted';
}

/** One primary HR/company admin per tenant — the person who manages that company's account. */
export const COMPANY_ADMINS: CompanyAdmin[] = [
  { id: 'ca1', name: 'Fatima Al-Sayed', initials: 'FA', email: 'fatima.a@swiftdesk.io', title: 'HR Manager', company: 'SwiftDesk', companyId: 'swiftdesk', status: 'ACTIVE', lastActive: '12 minutes ago', permissions: 'Full access' },
  { id: 'ca2', name: 'Daniel Ferreira', initials: 'DF', email: 'daniel.f@technova.ai', title: 'Head of People', company: 'TechNova', companyId: 'technova', status: 'ACTIVE', lastActive: '1 hour ago', permissions: 'Full access' },
  { id: 'ca3', name: 'Naomi Cheng', initials: 'NC', email: 'naomi.cheng@cloudworks.dev', title: 'HR Business Partner', company: 'CloudWorks', companyId: 'cloudworks', status: 'ACTIVE', lastActive: '3 hours ago', permissions: 'Full access' },
  { id: 'ca4', name: 'Kenji Watanabe', initials: 'KW', email: 'kenji.w@fincore.io', title: 'People Operations Lead', company: 'FinCore', companyId: 'fincore', status: 'ACTIVE', lastActive: 'Yesterday', permissions: 'Restricted' },
  { id: 'ca5', name: 'Chloe Bergström', initials: 'CB', email: 'chloe.b@healthsync.care', title: 'Talent Partner', company: 'HealthSync', companyId: 'healthsync', status: 'ACTIVE', lastActive: '2 days ago', permissions: 'Full access' },
  { id: 'ca6', name: 'Sofia Reyes', initials: 'SR', email: 'sofia.r@huntdigital.co', title: 'HR Generalist', company: 'Hunt Digital', companyId: 'huntdigital', status: 'ACTIVE', lastActive: '5 hours ago', permissions: 'Full access' },
  { id: 'ca7', name: 'Marcus Webb', initials: 'MW', email: 'marcus.webb@novasystems.tech', title: 'Founding HR Lead', company: 'Nova Systems', companyId: 'novasystems', status: 'INVITED', lastActive: 'Never signed in', permissions: 'Full access' },
  { id: 'ca8', name: 'Priya Sharma', initials: 'PS', email: 'priya.sharma@apexsolutions.com', title: 'HR Coordinator', company: 'Apex Solutions', companyId: 'apex', status: 'INVITED', lastActive: 'Never signed in', permissions: 'Restricted' },
];
