import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DashboardLayout from './layouts/DashboardLayout';
import RequireRole from './components/RequireRole';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Companies from './pages/Companies';
import CompanyAdmins from './pages/CompanyAdmins';
import PlatformAnalytics from './pages/PlatformAnalytics';
import AuditLogs from './pages/AuditLogs';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Directory from './pages/Directory';
import Departments from './pages/Departments';
import Attendance from './pages/Attendance';
import Leaves from './pages/Leaves';
import Payroll from './pages/Payroll';
import Recruitment from './pages/Recruitment';
import { useTheme, applyTheme } from './store/theme';

// Employee self-service pages
import MyProfile from './pages/MyProfile';
import MyAttendance from './pages/MyAttendance';
import MyLeaves from './pages/MyLeaves';
import MyPayslips from './pages/MyPayslips';
import MyDocuments from './pages/MyDocuments';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const { theme } = useTheme();

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />

            {/* Super Admin Routes */}
            <Route
              path="companies"
              element={
                <RequireRole roles={['SUPER_ADMIN']}>
                  <Companies />
                </RequireRole>
              }
            />
            <Route
              path="company-admins"
              element={
                <RequireRole roles={['SUPER_ADMIN']}>
                  <CompanyAdmins />
                </RequireRole>
              }
            />
            <Route
              path="analytics/:view"
              element={
                <RequireRole roles={['SUPER_ADMIN']}>
                  <PlatformAnalytics />
                </RequireRole>
              }
            />
            <Route
              path="audit-logs"
              element={
                <RequireRole roles={['SUPER_ADMIN']}>
                  <AuditLogs />
                </RequireRole>
              }
            />

            {/* Shared Management Routes */}
            <Route
              path="reports"
              element={
                <RequireRole roles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR']}>
                  <Reports />
                </RequireRole>
              }
            />
            <Route
              path="settings"
              element={
                <RequireRole roles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR', 'EMPLOYEE']}>
                  <Settings />
                </RequireRole>
              }
            />

            {/* Company HR / Shared Management Routes — EMPLOYEE has dedicated
                self-service equivalents (My Attendance, My Leaves, My Payslips)
                so these company-wide management views are HR/Admin-only. */}
            <Route
              path="directory"
              element={
                <RequireRole roles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR']}>
                  <Directory />
                </RequireRole>
              }
            />
            <Route
              path="departments"
              element={
                <RequireRole roles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR']}>
                  <Departments />
                </RequireRole>
              }
            />
            <Route
              path="attendance"
              element={
                <RequireRole roles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR']}>
                  <Attendance />
                </RequireRole>
              }
            />
            <Route
              path="leaves"
              element={
                <RequireRole roles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR']}>
                  <Leaves />
                </RequireRole>
              }
            />
            <Route
              path="payroll"
              element={
                <RequireRole roles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR']}>
                  <Payroll />
                </RequireRole>
              }
            />
            <Route
              path="recruitment"
              element={
                <RequireRole roles={['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR']}>
                  <Recruitment />
                </RequireRole>
              }
            />

            {/* Employee Self-Service Routes */}
            <Route
              path="my-profile"
              element={
                <RequireRole roles={['EMPLOYEE']}>
                  <MyProfile />
                </RequireRole>
              }
            />
            <Route
              path="my-attendance"
              element={
                <RequireRole roles={['EMPLOYEE']}>
                  <MyAttendance />
                </RequireRole>
              }
            />
            <Route
              path="my-leaves"
              element={
                <RequireRole roles={['EMPLOYEE']}>
                  <MyLeaves />
                </RequireRole>
              }
            />
            <Route
              path="my-payslips"
              element={
                <RequireRole roles={['EMPLOYEE']}>
                  <MyPayslips />
                </RequireRole>
              }
            />
            <Route
              path="my-documents"
              element={
                <RequireRole roles={['EMPLOYEE']}>
                  <MyDocuments />
                </RequireRole>
              }
            />

            <Route
              path="*"
              element={
                <div className="p-8 text-center text-muted-foreground">
                  Page not found.
                </div>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
