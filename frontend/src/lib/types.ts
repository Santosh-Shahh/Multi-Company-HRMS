export type Status = 'ACTIVE' | 'INACTIVE';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LEAVE';
export type LeaveType = 'SICK' | 'CASUAL' | 'ANNUAL';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PayrollStatus = 'DRAFT' | 'PROCESSED' | 'PAID';
export type CandidateStatus = 'APPLIED' | 'INTERVIEWING' | 'OFFERED' | 'REJECTED' | 'HIRED';

export interface Company {
  id: string;
  name: string;
  domain: string;
  address: string | null;
  status: Status;
  createdAt: string;
}

export interface EmployeeRef {
  id: string;
  firstName: string;
  lastName: string;
  empCode: string;
}

export interface Employee extends EmployeeRef {
  companyId: string;
  designation: string | null;
  dateOfJoining: string | null;
  salary: string | null;
  departmentId: string | null;
  department: Department | null;
  user: { email: string; role: string; isActive: boolean };
}

export interface Department {
  id: string;
  name: string;
  managerId: string | null;
  manager?: { id: string; firstName: string; lastName: string } | null;
  _count?: { employees: number };
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  status: AttendanceStatus;
  employee?: EmployeeRef;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  status: LeaveStatus;
  reason: string | null;
  createdAt: string;
  employee?: EmployeeRef;
}

export interface Payroll {
  id: string;
  employeeId: string;
  monthYear: string;
  basicSalary: string;
  allowances: string;
  deductions: string;
  netSalary: string;
  status: PayrollStatus;
  employee?: EmployeeRef;
}

export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  status: CandidateStatus;
  resumeUrl: string | null;
  createdAt: string;
}

export interface DashboardStats {
  scope: 'platform' | 'company';
  totalCompanies?: number;
  totalEmployees: number;
  onLeaveToday: number;
  pendingRequests: number;
  presentToday?: number;
  openPositions?: number;
}
