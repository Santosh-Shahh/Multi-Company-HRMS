import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../store/auth';
import { 
  Building2,
  Users,
  LogOut,
  LayoutDashboard,
  CalendarDays,
  FileText,
  CreditCard,
  Network,
  UserSearch
} from 'lucide-react';
import { Button } from '../components/ui/button';

export default function DashboardLayout() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
    { name: 'Companies', path: '/companies', icon: Building2, roles: ['SUPER_ADMIN'] },
    { name: 'Directory', path: '/directory', icon: Users, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
    { name: 'Departments', path: '/departments', icon: Network, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
    { name: 'Attendance', path: '/attendance', icon: CalendarDays, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
    { name: 'Leaves', path: '/leaves', icon: FileText, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
    { name: 'Payroll', path: '/payroll', icon: CreditCard, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
    { name: 'Recruitment', path: '/recruitment', icon: UserSearch, roles: ['COMPANY_ADMIN', 'HR'] },
  ];

  const filteredNav = navItems.filter(item => item.roles.includes(user.role));

  return (
    <div className="flex h-screen bg-muted/40">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r flex flex-col">
        <div className="h-16 flex items-center px-6 border-b">
          <h1 className="text-lg font-bold tracking-tight text-primary">HRMS Portal</h1>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto">
          <nav className="space-y-1">
            {filteredNav.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-primary/10 text-primary' 
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t space-y-4">
          <div className="px-3">
            <p className="text-sm font-medium leading-none">{user.email}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {user.role} {user.companyName ? `• ${user.companyName}` : ''}
            </p>
          </div>
          <Button variant="outline" className="w-full justify-start text-muted-foreground" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 border-b bg-card flex items-center px-6 justify-between">
          <h2 className="text-xl font-semibold capitalize">
            {location.pathname === '/' ? 'Dashboard' : location.pathname.split('/')[1]}
          </h2>
          {/* Header right side actions */}
        </header>
        <div className="flex-1 overflow-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
