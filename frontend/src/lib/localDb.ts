/**
 * Frontend-only persistence layer. Replaces the Prisma/Express backend with a
 * localStorage-backed store that mirrors the same entity shapes as `types.ts`
 * (which mirrored the Prisma schema). All reads/writes are synchronous; the
 * pages that used to call `api.get/post/...` now call these functions inside
 * their existing React Query `queryFn`/`mutationFn`, so the async plumbing
 * (loading/error states, cache invalidation) is unchanged.
 */
import type {
  Company, Employee, Department, Attendance, AttendanceStatus,
  LeaveRequest, LeaveStatus, Payroll, PayrollStatus, Candidate, CandidateStatus,
  DashboardStats,
} from './types';
import type { UserRole } from '../store/auth';

const DB_KEY = 'hrms-db-v1';
const DB_VERSION = 1;

export interface AuthUserRecord {
  id: string;
  email: string;
  password: string; // plaintext, demo-only, never do this in a real app
  role: UserRole;
  companyId: string | null;
  companyName: string | null;
  employeeId: string | null; // links to Employee.id for EMPLOYEE/HR/COMPANY_ADMIN
  isActive: boolean;
}

interface Db {
  version: number;
  users: AuthUserRecord[];
  companies: Company[];
  employees: Employee[];
  departments: Department[];
  attendance: Attendance[];
  leaves: LeaveRequest[];
  payroll: Payroll[];
  candidates: Candidate[];
}

const uid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

// ─── Seed data ────────────────────────────────────────────────────────────

function buildSeed(): Db {
  const companies: Company[] = [
    { id: 'swiftdesk', name: 'SwiftDesk', domain: 'swiftdesk.io', address: 'Bengaluru, India', status: 'ACTIVE', createdAt: '2024-01-12T00:00:00.000Z' },
    { id: 'technova', name: 'TechNova', domain: 'technova.ai', address: 'Pune, India', status: 'ACTIVE', createdAt: '2024-03-05T00:00:00.000Z' },
    { id: 'cloudworks', name: 'CloudWorks', domain: 'cloudworks.dev', address: 'Hyderabad, India', status: 'ACTIVE', createdAt: '2024-02-18T00:00:00.000Z' },
    { id: 'fincore', name: 'FinCore', domain: 'fincore.io', address: 'Mumbai, India', status: 'ACTIVE', createdAt: '2024-04-02T00:00:00.000Z' },
    { id: 'healthsync', name: 'HealthSync', domain: 'healthsync.care', address: 'Chennai, India', status: 'ACTIVE', createdAt: '2024-05-14T00:00:00.000Z' },
    { id: 'huntdigital', name: 'Hunt Digital', domain: 'huntdigital.co', address: 'Delhi, India', status: 'ACTIVE', createdAt: '2024-06-08T00:00:00.000Z' },
    { id: 'novasystems', name: 'Nova Systems', domain: 'novasystems.tech', address: 'Ahmedabad, India', status: 'ACTIVE', createdAt: '2026-07-22T00:00:00.000Z' },
    { id: 'apex', name: 'Apex Solutions', domain: 'apexsolutions.com', address: 'Gurugram, India', status: 'ACTIVE', createdAt: '2026-08-01T00:00:00.000Z' },
  ];

  const departmentDefs: Array<{ id: string; name: string; companyId: string; managerName: string }> = [
    { id: 'd-swiftdesk-eng', name: 'Engineering', companyId: 'swiftdesk', managerName: 'Tom Bakker' },
    { id: 'd-swiftdesk-product', name: 'Product', companyId: 'swiftdesk', managerName: 'Marcus Webb' },
    { id: 'd-swiftdesk-sales', name: 'Sales', companyId: 'swiftdesk', managerName: 'Diego Alves' },
    { id: 'd-swiftdesk-hr', name: 'HR', companyId: 'swiftdesk', managerName: 'Fatima Al-Sayed' },
    { id: 'd-swiftdesk-support', name: 'Customer Support', companyId: 'swiftdesk', managerName: 'Nadia Rahman' },
    { id: 'd-technova-eng', name: 'Engineering', companyId: 'technova', managerName: 'Rajesh Iyer' },
    { id: 'd-technova-hr', name: 'HR', companyId: 'technova', managerName: 'Daniel Ferreira' },
    { id: 'd-technova-ops', name: 'Operations', companyId: 'technova', managerName: 'Lucas Bianchi' },
    { id: 'd-cloudworks-eng', name: 'Engineering', companyId: 'cloudworks', managerName: 'Aisha Khan' },
    { id: 'd-fincore-finance', name: 'Finance', companyId: 'fincore', managerName: 'Kenji Watanabe' },
    { id: 'd-fincore-eng', name: 'Engineering', companyId: 'fincore', managerName: 'Amara Chukwu' },
    { id: 'd-healthsync-eng', name: 'Engineering', companyId: 'healthsync', managerName: 'Owen Fitzgerald' },
    { id: 'd-healthsync-hr', name: 'HR', companyId: 'healthsync', managerName: 'Chloe Bergström' },
    { id: 'd-huntdigital-marketing', name: 'Marketing', companyId: 'huntdigital', managerName: 'Sofia Reyes' },
  ];

  const employeeDefs: Array<{
    id: string; firstName: string; lastName: string; companyId: string; departmentId: string;
    designation: string; dateOfJoining: string; salary: number; email: string; role: 'HR' | 'COMPANY_ADMIN' | 'EMPLOYEE';
  }> = [
    { id: 'e-priya', firstName: 'Priya', lastName: 'Sharma', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-eng', designation: 'Senior Software Engineer', dateOfJoining: '2022-03-15', salary: 145000, email: 'priya.sharma@swiftdesk.io', role: 'EMPLOYEE' },
    { id: 'e-marcus', firstName: 'Marcus', lastName: 'Webb', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-product', designation: 'Product Manager', dateOfJoining: '2021-09-01', salary: 165000, email: 'marcus.webb@swiftdesk.io', role: 'EMPLOYEE' },
    { id: 'e-elena', firstName: 'Elena', lastName: 'Popescu', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-product', designation: 'Product Designer', dateOfJoining: '2026-08-04', salary: 95000, email: 'elena.p@swiftdesk.io', role: 'EMPLOYEE' },
    { id: 'e-diego', firstName: 'Diego', lastName: 'Alves', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-sales', designation: 'Sales Manager', dateOfJoining: '2026-07-25', salary: 110000, email: 'diego.alves@swiftdesk.io', role: 'EMPLOYEE' },
    { id: 'e-fatima', firstName: 'Fatima', lastName: 'Al-Sayed', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-hr', designation: 'HR Manager', dateOfJoining: '2021-07-15', salary: 115000, email: 'fatima.a@swiftdesk.io', role: 'HR' },
    { id: 'e-nadia', firstName: 'Nadia', lastName: 'Rahman', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-support', designation: 'Customer Success Manager', dateOfJoining: '2023-04-20', salary: 82000, email: 'nadia.r@swiftdesk.io', role: 'EMPLOYEE' },
    { id: 'e-yuki', firstName: 'Yuki', lastName: 'Tanaka', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-eng', designation: 'QA Lead', dateOfJoining: '2022-09-10', salary: 98000, email: 'yuki.t@swiftdesk.io', role: 'EMPLOYEE' },
    { id: 'e-wanjiru', firstName: 'Wanjiru', lastName: 'Kamau', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-sales', designation: 'Sales Executive', dateOfJoining: '2022-12-05', salary: 52000, email: 'wanjiru.k@swiftdesk.io', role: 'EMPLOYEE' },
    { id: 'e-tom', firstName: 'Tom', lastName: 'Bakker', companyId: 'swiftdesk', departmentId: 'd-swiftdesk-eng', designation: 'Engineering Manager', dateOfJoining: '2021-06-01', salary: 225000, email: 'tom.bakker@swiftdesk.io', role: 'COMPANY_ADMIN' },

    { id: 'e-rajesh', firstName: 'Rajesh', lastName: 'Iyer', companyId: 'technova', departmentId: 'd-technova-eng', designation: 'Backend Engineer', dateOfJoining: '2026-08-01', salary: 92000, email: 'rajesh.iyer@technova.ai', role: 'EMPLOYEE' },
    { id: 'e-daniel', firstName: 'Daniel', lastName: 'Ferreira', companyId: 'technova', departmentId: 'd-technova-hr', designation: 'Recruiter', dateOfJoining: '2023-03-22', salary: 62000, email: 'daniel.f@technova.ai', role: 'HR' },
    { id: 'e-lucas', firstName: 'Lucas', lastName: 'Bianchi', companyId: 'technova', departmentId: 'd-technova-ops', designation: 'Operations Manager', dateOfJoining: '2022-05-02', salary: 108000, email: 'lucas.b@technova.ai', role: 'EMPLOYEE' },

    { id: 'e-aisha', firstName: 'Aisha', lastName: 'Khan', companyId: 'cloudworks', departmentId: 'd-cloudworks-eng', designation: 'Senior Engineer', dateOfJoining: '2022-06-03', salary: 138000, email: 'aisha.khan@cloudworks.dev', role: 'EMPLOYEE' },
    { id: 'e-liam', firstName: 'Liam', lastName: "O'Brien", companyId: 'cloudworks', departmentId: 'd-cloudworks-eng', designation: 'DevOps Engineer', dateOfJoining: '2023-01-08', salary: 102000, email: 'liam.obrien@cloudworks.dev', role: 'EMPLOYEE' },
    { id: 'e-naomi', firstName: 'Naomi', lastName: 'Cheng', companyId: 'cloudworks', departmentId: 'd-cloudworks-eng', designation: 'HR Business Partner', dateOfJoining: '2022-02-14', salary: 90000, email: 'naomi.cheng@cloudworks.dev', role: 'COMPANY_ADMIN' },

    { id: 'e-kenji', firstName: 'Kenji', lastName: 'Watanabe', companyId: 'fincore', departmentId: 'd-fincore-finance', designation: 'Finance Analyst', dateOfJoining: '2023-02-14', salary: 72000, email: 'kenji.w@fincore.io', role: 'HR' },
    { id: 'e-amara', firstName: 'Amara', lastName: 'Chukwu', companyId: 'fincore', departmentId: 'd-fincore-eng', designation: 'Data Scientist', dateOfJoining: '2021-08-16', salary: 152000, email: 'amara.c@fincore.io', role: 'EMPLOYEE' },

    { id: 'e-chloe', firstName: 'Chloe', lastName: 'Bergström', companyId: 'healthsync', departmentId: 'd-healthsync-hr', designation: 'Talent Partner', dateOfJoining: '2026-07-28', salary: 68000, email: 'chloe.b@healthsync.care', role: 'HR' },
    { id: 'e-owen', firstName: 'Owen', lastName: 'Fitzgerald', companyId: 'healthsync', departmentId: 'd-healthsync-eng', designation: 'Platform Engineer', dateOfJoining: '2022-02-28', salary: 118000, email: 'owen.f@healthsync.care', role: 'EMPLOYEE' },

    { id: 'e-sofia', firstName: 'Sofia', lastName: 'Reyes', companyId: 'huntdigital', departmentId: 'd-huntdigital-marketing', designation: 'HR Generalist', dateOfJoining: '2022-11-01', salary: 105000, email: 'sofia.r@huntdigital.co', role: 'HR' },
    { id: 'e-meera', firstName: 'Meera', lastName: 'Patel', companyId: 'huntdigital', departmentId: 'd-huntdigital-marketing', designation: 'Content Strategist', dateOfJoining: '2023-07-04', salary: 58000, email: 'meera.p@huntdigital.co', role: 'EMPLOYEE' },
  ];

  const departments: Department[] = departmentDefs.map((d) => {
    const managerEmp = employeeDefs.find((e) => `${e.firstName} ${e.lastName}` === d.managerName && e.companyId === d.companyId);
    return {
      id: d.id,
      name: d.name,
      managerId: managerEmp ? managerEmp.id : null,
      manager: managerEmp ? { id: managerEmp.id, firstName: managerEmp.firstName, lastName: managerEmp.lastName } : null,
      _count: { employees: employeeDefs.filter((e) => e.departmentId === d.id).length },
    };
  });

  const employees: Employee[] = employeeDefs.map((e, i) => {
    const dept = departments.find((d) => d.id === e.departmentId) ?? null;
    return {
      id: e.id,
      firstName: e.firstName,
      lastName: e.lastName,
      empCode: `EMP-${String(i + 1).padStart(4, '0')}`,
      companyId: e.companyId,
      designation: e.designation,
      dateOfJoining: e.dateOfJoining,
      salary: String(e.salary),
      departmentId: e.departmentId,
      department: dept,
      user: { email: e.email, role: e.role, isActive: true },
    };
  });

  // ── Auth users: seeded logins + one per employee (email/role reused) ────
  const users: AuthUserRecord[] = [
    { id: 'u-super', email: 'super@hrms.com', password: 'admin123', role: 'SUPER_ADMIN', companyId: null, companyName: null, employeeId: null, isActive: true },
    { id: 'u-hr-acme', email: 'hr@acme.com', password: 'hr123456', role: 'COMPANY_ADMIN', companyId: 'swiftdesk', companyName: 'SwiftDesk', employeeId: 'e-tom', isActive: true },
    { id: 'u-emp-acme', email: 'john@acme.com', password: 'emp123', role: 'EMPLOYEE', companyId: 'swiftdesk', companyName: 'SwiftDesk', employeeId: 'e-priya', isActive: true },
    ...employeeDefs.map((e): AuthUserRecord => ({
      id: `u-${e.id}`,
      email: e.email,
      password: 'password123',
      role: e.role,
      companyId: e.companyId,
      companyName: companies.find((c) => c.id === e.companyId)?.name ?? null,
      employeeId: e.id,
      isActive: true,
    })),
  ];

  // ── Attendance: last 14 days for a handful of employees ─────────────────
  const attendance: Attendance[] = [];
  const attendanceEmployees = employees.slice(0, 8);
  for (const emp of attendanceEmployees) {
    for (let d = 13; d >= 0; d--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - d);
      const day = date.getDay();
      if (day === 0) continue; // Sunday is the only weekly holiday
      const dateStr = date.toISOString().slice(0, 10);
      const checkInHour = 9 + Math.floor(Math.random() * 2);
      const checkInMin = Math.floor(Math.random() * 60);
      const checkIn = new Date(date);
      checkIn.setHours(checkInHour, checkInMin, 0, 0);
      const checkOut = new Date(date);
      checkOut.setHours(18, Math.floor(Math.random() * 30), 0, 0);
      const status: AttendanceStatus = checkInHour >= 10 ? 'HALF_DAY' : 'PRESENT';
      attendance.push({
        id: uid('att'),
        employeeId: emp.id,
        date: dateStr,
        checkIn: checkIn.toISOString(),
        checkOut: d === 0 ? null : checkOut.toISOString(),
        status,
        employee: { id: emp.id, firstName: emp.firstName, lastName: emp.lastName, empCode: emp.empCode },
      });
    }
  }

  // ── Leave requests ────────────────────────────────────────────────────
  const leaveDefs: Array<{ empId: string; type: 'SICK' | 'CASUAL' | 'ANNUAL'; start: string; end: string; status: LeaveStatus; reason: string }> = [
    { empId: 'e-marcus', type: 'ANNUAL', start: '2026-08-18', end: '2026-08-22', status: 'PENDING', reason: 'Family vacation' },
    { empId: 'e-sofia', type: 'SICK', start: '2026-08-06', end: '2026-08-07', status: 'PENDING', reason: 'Medical appointment' },
    { empId: 'e-kenji', type: 'CASUAL', start: '2026-08-12', end: '2026-08-12', status: 'PENDING', reason: 'Personal work' },
    { empId: 'e-amara', type: 'CASUAL', start: '2026-08-08', end: '2026-08-09', status: 'PENDING', reason: 'Family emergency' },
    { empId: 'e-liam', type: 'ANNUAL', start: '2026-08-25', end: '2026-09-05', status: 'PENDING', reason: 'Travel' },
    { empId: 'e-priya', type: 'ANNUAL', start: '2026-07-10', end: '2026-07-12', status: 'APPROVED', reason: 'Personal trip' },
    { empId: 'e-nadia', type: 'SICK', start: '2026-07-20', end: '2026-07-21', status: 'APPROVED', reason: 'Fever' },
    { empId: 'e-owen', type: 'SICK', start: '2026-07-18', end: '2026-07-19', status: 'REJECTED', reason: 'Sick leave' },
  ];
  const leaves: LeaveRequest[] = leaveDefs.map((l) => {
    const emp = employees.find((e) => e.id === l.empId)!;
    return {
      id: uid('leave'),
      employeeId: emp.id,
      leaveType: l.type,
      startDate: l.start,
      endDate: l.end,
      status: l.status,
      reason: l.reason,
      createdAt: new Date().toISOString(),
      employee: { id: emp.id, firstName: emp.firstName, lastName: emp.lastName, empCode: emp.empCode },
    };
  });

  // ── Payroll: current month, DRAFT for all seeded employees ──────────────
  const monthYear = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  })();
  const payroll: Payroll[] = employees.map((emp) => {
    const basic = Number(emp.salary) * 0.6;
    const allowances = Number(emp.salary) * 0.4;
    const deductions = Number(emp.salary) * 0.137;
    const net = basic + allowances - deductions;
    return {
      id: uid('pay'),
      employeeId: emp.id,
      monthYear,
      basicSalary: basic.toFixed(2),
      allowances: allowances.toFixed(2),
      deductions: deductions.toFixed(2),
      netSalary: net.toFixed(2),
      status: 'PROCESSED' as PayrollStatus,
      employee: { id: emp.id, firstName: emp.firstName, lastName: emp.lastName, empCode: emp.empCode },
    };
  });

  // ── Candidates ────────────────────────────────────────────────────────
  const candidateDefs: Array<{ firstName: string; lastName: string; email: string; jobTitle: string; status: CandidateStatus }> = [
    { firstName: 'Preethi', lastName: 'Nair', email: 'preethi.nair@example.com', jobTitle: 'Senior Frontend Engineer', status: 'INTERVIEWING' },
    { firstName: 'James', lastName: 'Morrison', email: 'james.morrison@example.com', jobTitle: 'DevOps Lead', status: 'INTERVIEWING' },
    { firstName: 'Ana', lastName: 'Kowalski', email: 'ana.kowalski@example.com', jobTitle: 'Product Manager', status: 'APPLIED' },
    { firstName: 'Tariq', lastName: 'Al-Farsi', email: 'tariq.alfarsi@example.com', jobTitle: 'Data Engineer', status: 'OFFERED' },
    { firstName: 'Mei', lastName: 'Lin', email: 'mei.lin@example.com', jobTitle: 'UX Designer', status: 'INTERVIEWING' },
    { firstName: 'Robert', lastName: 'Osei', email: 'robert.osei@example.com', jobTitle: 'Sales Executive', status: 'APPLIED' },
    { firstName: 'Isabelle', lastName: 'Dubois', email: 'isabelle.dubois@example.com', jobTitle: 'HR Business Partner', status: 'APPLIED' },
  ];
  const candidates: Candidate[] = candidateDefs.map((c, i) => ({
    id: uid('cand'),
    firstName: c.firstName,
    lastName: c.lastName,
    email: c.email,
    jobTitle: c.jobTitle,
    status: c.status,
    resumeUrl: null,
    createdAt: new Date(Date.now() - (candidateDefs.length - i) * 86400000).toISOString(),
  }));

  return { version: DB_VERSION, users, companies, employees, departments, attendance, leaves, payroll, candidates };
}

// ─── Persistence ────────────────────────────────────────────────────────

let cache: Db | null = null;

function load(): Db {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Db;
      if (parsed.version === DB_VERSION) {
        cache = parsed;
        return cache;
      }
    }
  } catch {
    // fall through to reseed
  }
  cache = buildSeed();
  save();
  return cache;
}

function save() {
  if (!cache) return;
  localStorage.setItem(DB_KEY, JSON.stringify(cache));
}

export function resetDb(): void {
  cache = buildSeed();
  save();
}

// ─── Auth ───────────────────────────────────────────────────────────────

export function findUserByCredentials(email: string, password: string): AuthUserRecord | null {
  const db = load();
  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.isActive);
  if (!user || user.password !== password) return null;
  return user;
}

export function findUserByEmail(email: string): AuthUserRecord | null {
  const db = load();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null;
}

// ─── Company scoping ────────────────────────────────────────────────────

export interface Scope {
  role: UserRole;
  companyId: string | null;
}

function scopedCompanyId(scope: Scope, requestedCompanyId?: string | null): string | null {
  if (scope.role === 'SUPER_ADMIN') return requestedCompanyId ?? null;
  return scope.companyId;
}

// ─── Companies ──────────────────────────────────────────────────────────

export const companiesApi = {
  list: (): Company[] => load().companies,
  get: (id: string): Company | undefined => load().companies.find((c) => c.id === id),
  create: (data: Omit<Company, 'id' | 'createdAt'>): Company => {
    const db = load();
    const company: Company = { ...data, id: uid('co'), createdAt: new Date().toISOString() };
    db.companies.push(company);
    save();
    return company;
  },
  update: (id: string, data: Partial<Omit<Company, 'id' | 'createdAt'>>): Company => {
    const db = load();
    const idx = db.companies.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Company not found');
    db.companies[idx] = { ...db.companies[idx]!, ...data };
    save();
    return db.companies[idx]!;
  },
  remove: (id: string): void => {
    const db = load();
    db.companies = db.companies.filter((c) => c.id !== id);
    save();
  },
};

// ─── Employees ──────────────────────────────────────────────────────────

export const employeesApi = {
  list: (scope: Scope): Employee[] => {
    const db = load();
    const companyId = scopedCompanyId(scope);
    const list = companyId ? db.employees.filter((e) => e.companyId === companyId) : db.employees;
    const canSeeSalary = scope.role === 'SUPER_ADMIN' || scope.role === 'COMPANY_ADMIN' || scope.role === 'HR';
    return list.map((e) => (canSeeSalary ? e : { ...e, salary: null }));
  },
  create: (
    scope: Scope,
    data: { firstName: string; lastName: string; empCode: string; departmentId: string | null; designation: string | null; dateOfJoining: string | null; salary: number; email: string; password: string; role: string }
  ): Employee => {
    const db = load();
    const companyId = scope.companyId;
    if (!companyId) throw new Error('Missing company context');
    const dept = db.departments.find((d) => d.id === data.departmentId) ?? null;
    const employee: Employee = {
      id: uid('emp'),
      firstName: data.firstName,
      lastName: data.lastName,
      empCode: data.empCode,
      companyId,
      designation: data.designation,
      dateOfJoining: data.dateOfJoining,
      salary: String(data.salary),
      departmentId: data.departmentId,
      department: dept,
      user: { email: data.email, role: data.role, isActive: true },
    };
    db.employees.push(employee);
    db.users.push({
      id: uid('u'),
      email: data.email,
      password: data.password,
      role: data.role as UserRole,
      companyId,
      companyName: db.companies.find((c) => c.id === companyId)?.name ?? null,
      employeeId: employee.id,
      isActive: true,
    });
    if (dept) dept._count = { employees: (dept._count?.employees ?? 0) + 1 };
    save();
    return employee;
  },
  update: (
    id: string,
    data: { firstName: string; lastName: string; empCode: string; departmentId: string | null; designation: string | null; dateOfJoining: string | null; salary: number; isActive: boolean }
  ): Employee => {
    const db = load();
    const idx = db.employees.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Employee not found');
    const dept = db.departments.find((d) => d.id === data.departmentId) ?? null;
    const existing = db.employees[idx]!;
    db.employees[idx] = {
      ...existing,
      firstName: data.firstName,
      lastName: data.lastName,
      empCode: data.empCode,
      departmentId: data.departmentId,
      designation: data.designation,
      dateOfJoining: data.dateOfJoining,
      salary: String(data.salary),
      department: dept,
      user: { ...existing.user, isActive: data.isActive },
    };
    const user = db.users.find((u) => u.employeeId === id);
    if (user) user.isActive = data.isActive;
    save();
    return db.employees[idx]!;
  },
};

// ─── Departments ────────────────────────────────────────────────────────

export const departmentsApi = {
  list: (scope: Scope): Department[] => {
    const db = load();
    const companyId = scopedCompanyId(scope);
    if (!companyId) return db.departments;
    const empIds = new Set(db.employees.filter((e) => e.companyId === companyId).map((e) => e.id));
    return db.departments.filter((d) =>
      d.id.startsWith(`d-${companyId}`) || (d.managerId && empIds.has(d.managerId))
    );
  },
  create: (_scope: Scope, data: { name: string; managerId: string | null }): Department => {
    const db = load();
    const manager = data.managerId ? db.employees.find((e) => e.id === data.managerId) : null;
    const department: Department = {
      id: uid('dept'),
      name: data.name,
      managerId: data.managerId,
      manager: manager ? { id: manager.id, firstName: manager.firstName, lastName: manager.lastName } : null,
      _count: { employees: 0 },
    };
    db.departments.push(department);
    save();
    return department;
  },
  update: (id: string, data: { name: string; managerId: string | null }): Department => {
    const db = load();
    const idx = db.departments.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error('Department not found');
    const manager = data.managerId ? db.employees.find((e) => e.id === data.managerId) : null;
    db.departments[idx] = {
      ...db.departments[idx]!,
      name: data.name,
      managerId: data.managerId,
      manager: manager ? { id: manager.id, firstName: manager.firstName, lastName: manager.lastName } : null,
    };
    save();
    return db.departments[idx]!;
  },
  remove: (id: string): void => {
    const db = load();
    db.departments = db.departments.filter((d) => d.id !== id);
    db.employees.forEach((e) => {
      if (e.departmentId === id) {
        e.departmentId = null;
        e.department = null;
      }
    });
    save();
  },
};

// ─── Attendance ─────────────────────────────────────────────────────────

export const attendanceApi = {
  today: (employeeId: string): Attendance | null => {
    const db = load();
    const todayStr = new Date().toISOString().slice(0, 10);
    return db.attendance.find((a) => a.employeeId === employeeId && a.date === todayStr) ?? null;
  },
  list: (scope: Scope, employeeId: string | null, from: string, to: string): Attendance[] => {
    const db = load();
    const companyId = scopedCompanyId(scope);
    const companyEmpIds = companyId ? new Set(db.employees.filter((e) => e.companyId === companyId).map((e) => e.id)) : null;
    return db.attendance.filter((a) => {
      if (a.date < from || a.date > to) return false;
      if (employeeId && a.employeeId !== employeeId) return false;
      if (companyEmpIds && !companyEmpIds.has(a.employeeId)) return false;
      return true;
    });
  },
  checkIn: (employeeId: string): Attendance => {
    const db = load();
    const todayStr = new Date().toISOString().slice(0, 10);
    const existing = db.attendance.find((a) => a.employeeId === employeeId && a.date === todayStr);
    if (existing) return existing;
    const emp = db.employees.find((e) => e.id === employeeId)!;
    const now = new Date();
    const isLate = now.getHours() >= 10;
    const record: Attendance = {
      id: uid('att'),
      employeeId,
      date: todayStr,
      checkIn: now.toISOString(),
      checkOut: null,
      status: isLate ? 'HALF_DAY' : 'PRESENT',
      employee: { id: emp.id, firstName: emp.firstName, lastName: emp.lastName, empCode: emp.empCode },
    };
    db.attendance.push(record);
    save();
    return record;
  },
  checkOut: (employeeId: string): Attendance => {
    const db = load();
    const todayStr = new Date().toISOString().slice(0, 10);
    const idx = db.attendance.findIndex((a) => a.employeeId === employeeId && a.date === todayStr);
    if (idx === -1) throw new Error('No check-in found for today');
    db.attendance[idx] = { ...db.attendance[idx]!, checkOut: new Date().toISOString() };
    save();
    return db.attendance[idx]!;
  },
  upsert: (data: { employeeId: string; date: string; checkIn: string; checkOut: string | null; status: AttendanceStatus }): Attendance => {
    const db = load();
    const emp = db.employees.find((e) => e.id === data.employeeId)!;
    const idx = db.attendance.findIndex((a) => a.employeeId === data.employeeId && a.date === data.date);
    const record: Attendance = {
      id: idx >= 0 ? db.attendance[idx]!.id : uid('att'),
      ...data,
      employee: { id: emp.id, firstName: emp.firstName, lastName: emp.lastName, empCode: emp.empCode },
    };
    if (idx >= 0) db.attendance[idx] = record;
    else db.attendance.push(record);
    save();
    return record;
  },
  remove: (id: string): void => {
    const db = load();
    db.attendance = db.attendance.filter((a) => a.id !== id);
    save();
  },
};

// ─── Leaves ─────────────────────────────────────────────────────────────

export const leavesApi = {
  list: (scope: Scope, employeeId: string | null, status?: LeaveStatus | ''): LeaveRequest[] => {
    const db = load();
    const companyId = scopedCompanyId(scope);
    const companyEmpIds = companyId ? new Set(db.employees.filter((e) => e.companyId === companyId).map((e) => e.id)) : null;
    return db.leaves.filter((l) => {
      if (employeeId && l.employeeId !== employeeId) return false;
      if (companyEmpIds && !companyEmpIds.has(l.employeeId)) return false;
      if (status && l.status !== status) return false;
      return true;
    });
  },
  create: (employeeId: string, data: { leaveType: LeaveRequest['leaveType']; startDate: string; endDate: string; reason: string | null }): LeaveRequest => {
    const db = load();
    const emp = db.employees.find((e) => e.id === employeeId)!;
    const request: LeaveRequest = {
      id: uid('leave'),
      employeeId,
      leaveType: data.leaveType,
      startDate: data.startDate,
      endDate: data.endDate,
      status: 'PENDING',
      reason: data.reason,
      createdAt: new Date().toISOString(),
      employee: { id: emp.id, firstName: emp.firstName, lastName: emp.lastName, empCode: emp.empCode },
    };
    db.leaves.push(request);
    save();
    return request;
  },
  decide: (id: string, status: 'APPROVED' | 'REJECTED'): LeaveRequest => {
    const db = load();
    const idx = db.leaves.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error('Leave request not found');
    db.leaves[idx] = { ...db.leaves[idx]!, status };
    save();
    return db.leaves[idx]!;
  },
  remove: (id: string): void => {
    const db = load();
    db.leaves = db.leaves.filter((l) => l.id !== id);
    save();
  },
};

// ─── Payroll ────────────────────────────────────────────────────────────

export const payrollApi = {
  list: (scope: Scope, employeeId: string | null, monthYear: string): Payroll[] => {
    const db = load();
    const companyId = scopedCompanyId(scope);
    const companyEmpIds = companyId ? new Set(db.employees.filter((e) => e.companyId === companyId).map((e) => e.id)) : null;
    return db.payroll.filter((p) => {
      if (p.monthYear !== monthYear) return false;
      if (employeeId && p.employeeId !== employeeId) return false;
      if (companyEmpIds && !companyEmpIds.has(p.employeeId)) return false;
      return true;
    });
  },
  generate: (scope: Scope, monthYear: string): { created: number; skipped: number } => {
    const db = load();
    const companyId = scope.companyId;
    const pool = companyId ? db.employees.filter((e) => e.companyId === companyId) : db.employees;
    let created = 0;
    let skipped = 0;
    for (const emp of pool) {
      const exists = db.payroll.some((p) => p.employeeId === emp.id && p.monthYear === monthYear);
      if (exists) {
        skipped++;
        continue;
      }
      const basic = Number(emp.salary) * 0.6;
      const allowances = Number(emp.salary) * 0.4;
      const deductions = Number(emp.salary) * 0.137;
      const net = basic + allowances - deductions;
      db.payroll.push({
        id: uid('pay'),
        employeeId: emp.id,
        monthYear,
        basicSalary: basic.toFixed(2),
        allowances: allowances.toFixed(2),
        deductions: deductions.toFixed(2),
        netSalary: net.toFixed(2),
        status: 'DRAFT',
        employee: { id: emp.id, firstName: emp.firstName, lastName: emp.lastName, empCode: emp.empCode },
      });
      created++;
    }
    save();
    return { created, skipped };
  },
  upsert: (data: { employeeId: string; monthYear: string; basicSalary: number; allowances: number; deductions: number }): Payroll => {
    const db = load();
    const emp = db.employees.find((e) => e.id === data.employeeId)!;
    const net = data.basicSalary + data.allowances - data.deductions;
    const idx = db.payroll.findIndex((p) => p.employeeId === data.employeeId && p.monthYear === data.monthYear);
    const record: Payroll = {
      id: idx >= 0 ? db.payroll[idx]!.id : uid('pay'),
      employeeId: data.employeeId,
      monthYear: data.monthYear,
      basicSalary: data.basicSalary.toFixed(2),
      allowances: data.allowances.toFixed(2),
      deductions: data.deductions.toFixed(2),
      netSalary: net.toFixed(2),
      status: idx >= 0 ? db.payroll[idx]!.status : 'DRAFT',
      employee: { id: emp.id, firstName: emp.firstName, lastName: emp.lastName, empCode: emp.empCode },
    };
    if (idx >= 0) db.payroll[idx] = record;
    else db.payroll.push(record);
    save();
    return record;
  },
  updateStatus: (id: string, status: PayrollStatus): Payroll => {
    const db = load();
    const idx = db.payroll.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Payroll record not found');
    db.payroll[idx] = { ...db.payroll[idx]!, status };
    save();
    return db.payroll[idx]!;
  },
};

// ─── Candidates ─────────────────────────────────────────────────────────

export const candidatesApi = {
  list: (status?: CandidateStatus | '', search?: string): Candidate[] => {
    const db = load();
    let list = db.candidates;
    if (status) list = list.filter((c) => c.status === status);
    if (search) {
      const term = search.toLowerCase();
      list = list.filter((c) => `${c.firstName} ${c.lastName} ${c.jobTitle}`.toLowerCase().includes(term));
    }
    return list;
  },
  create: (data: Omit<Candidate, 'id' | 'createdAt'>): Candidate => {
    const db = load();
    const candidate: Candidate = { ...data, id: uid('cand'), createdAt: new Date().toISOString() };
    db.candidates.push(candidate);
    save();
    return candidate;
  },
  update: (id: string, data: Partial<Omit<Candidate, 'id' | 'createdAt'>>): Candidate => {
    const db = load();
    const idx = db.candidates.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Candidate not found');
    db.candidates[idx] = { ...db.candidates[idx]!, ...data };
    save();
    return db.candidates[idx]!;
  },
  remove: (id: string): void => {
    const db = load();
    db.candidates = db.candidates.filter((c) => c.id !== id);
    save();
  },
};

// ─── Dashboard stats ────────────────────────────────────────────────────

export const dashboardApi = {
  stats: (scope: Scope, requestedCompanyId?: string | null): DashboardStats => {
    const db = load();
    const todayStr = new Date().toISOString().slice(0, 10);
    if (scope.role === 'SUPER_ADMIN' && !requestedCompanyId) {
      return {
        scope: 'platform',
        totalCompanies: db.companies.length,
        totalEmployees: db.employees.length,
        onLeaveToday: db.leaves.filter((l) => l.status === 'APPROVED' && l.startDate <= todayStr && l.endDate >= todayStr).length,
        pendingRequests: db.leaves.filter((l) => l.status === 'PENDING').length,
      };
    }
    const companyId = scopedCompanyId(scope, requestedCompanyId);
    const companyEmpIds = new Set(db.employees.filter((e) => !companyId || e.companyId === companyId).map((e) => e.id));
    return {
      scope: 'company',
      totalEmployees: companyEmpIds.size,
      onLeaveToday: db.leaves.filter((l) => companyEmpIds.has(l.employeeId) && l.status === 'APPROVED' && l.startDate <= todayStr && l.endDate >= todayStr).length,
      pendingRequests: db.leaves.filter((l) => companyEmpIds.has(l.employeeId) && l.status === 'PENDING').length,
      presentToday: db.attendance.filter((a) => companyEmpIds.has(a.employeeId) && a.date === todayStr).length,
      openPositions: db.candidates.filter((c) => c.status === 'APPLIED' || c.status === 'INTERVIEWING').length,
    };
  },
};
