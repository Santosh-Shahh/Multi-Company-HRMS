import { useAuth } from '@/store/auth';
import { SuperAdminDashboard } from './dashboards/SuperAdminDashboard';
import { CompanyAdminDashboard } from './dashboards/CompanyAdminDashboard';
import { EmployeeDashboard } from './dashboards/EmployeeDashboard';

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === 'SUPER_ADMIN') {
    return <SuperAdminDashboard />;
  }

  if (user.role === 'COMPANY_ADMIN' || user.role === 'HR') {
    return <CompanyAdminDashboard />;
  }

  return <EmployeeDashboard />;
}
