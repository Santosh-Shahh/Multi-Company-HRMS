import { Link, useLocation } from 'react-router-dom';
import {
  Building2, Users, LayoutDashboard, CalendarDays, FileText,
  CreditCard, Network, UserSearch, BarChart3, ShieldAlert, User,
  FolderCheck, Settings, UserCog, TrendingUp, ChevronLeft, ChevronRight,
  LogOut, Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth, type UserRole } from '@/store/auth';
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from '@/components/ui/tooltip';

interface NavItem {
  name: string;
  path: string;
  icon: typeof LayoutDashboard;
  roles: UserRole[];
  badge?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const SUPER_ADMIN_NAV: NavGroup[] = [
  {
    label: 'Platform',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['SUPER_ADMIN'] },
      { name: 'Companies', path: '/companies', icon: Building2, roles: ['SUPER_ADMIN'] },
      { name: 'Company Admins', path: '/company-admins', icon: UserCog, roles: ['SUPER_ADMIN'] },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { name: 'Workforce', path: '/analytics/workforce', icon: Users, roles: ['SUPER_ADMIN'] },
      { name: 'Payroll', path: '/analytics/payroll', icon: CreditCard, roles: ['SUPER_ADMIN'] },
      { name: 'Growth', path: '/analytics/growth', icon: TrendingUp, roles: ['SUPER_ADMIN'] },
    ],
  },
  {
    label: 'Management',
    items: [
      { name: 'Audit Logs', path: '/audit-logs', icon: ShieldAlert, roles: ['SUPER_ADMIN'] },
      { name: 'Reports', path: '/reports', icon: FileText, roles: ['SUPER_ADMIN'] },
      { name: 'Settings', path: '/settings', icon: Settings, roles: ['SUPER_ADMIN'] },
    ],
  },
];

const COMPANY_ADMIN_NAV: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['COMPANY_ADMIN', 'HR'] },
    ],
  },
  {
    label: 'Workforce',
    items: [
      { name: 'Employees', path: '/directory', icon: Users, roles: ['COMPANY_ADMIN', 'HR'] },
      { name: 'Departments', path: '/departments', icon: Network, roles: ['COMPANY_ADMIN', 'HR'] },
      { name: 'Attendance', path: '/attendance', icon: CalendarDays, roles: ['COMPANY_ADMIN', 'HR'] },
      { name: 'Leave Management', path: '/leaves', icon: FileText, roles: ['COMPANY_ADMIN', 'HR'] },
    ],
  },
  {
    label: 'Operations',
    items: [
      { name: 'Payroll', path: '/payroll', icon: CreditCard, roles: ['COMPANY_ADMIN', 'HR'] },
      { name: 'Recruitment', path: '/recruitment', icon: UserSearch, roles: ['COMPANY_ADMIN', 'HR'] },
    ],
  },
  {
    label: 'Insights',
    items: [
      { name: 'Reports', path: '/reports', icon: BarChart3, roles: ['COMPANY_ADMIN', 'HR'] },
      { name: 'Settings', path: '/settings', icon: Settings, roles: ['COMPANY_ADMIN', 'HR'] },
    ],
  },
];

const EMPLOYEE_NAV: NavGroup[] = [
  {
    label: '',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['EMPLOYEE'] },
      { name: 'My Profile', path: '/my-profile', icon: User, roles: ['EMPLOYEE'] },
      { name: 'Attendance', path: '/my-attendance', icon: CalendarDays, roles: ['EMPLOYEE'] },
      { name: 'Leave', path: '/my-leaves', icon: FileText, roles: ['EMPLOYEE'] },
      { name: 'Payslips', path: '/my-payslips', icon: CreditCard, roles: ['EMPLOYEE'] },
      { name: 'Documents', path: '/my-documents', icon: FolderCheck, roles: ['EMPLOYEE'] },
      { name: 'Settings', path: '/settings', icon: Settings, roles: ['EMPLOYEE'] },
    ],
  },
];

const ROLE_CONFIG: Record<string, {
  brandName: string;
  brandSub: string;
  iconColor: string;
  groups: NavGroup[];
  accentText: string;
}> = {
  SUPER_ADMIN: {
    brandName: 'HRMS',
    brandSub: 'Super Admin',
    iconColor: 'from-violet-500 to-indigo-600',
    accentText: 'Platform Control',
    groups: SUPER_ADMIN_NAV,
  },
  COMPANY_ADMIN: {
    brandName: 'HRMS',
    brandSub: 'Company Admin',
    iconColor: 'from-primary to-emerald-600',
    accentText: 'HR Console',
    groups: COMPANY_ADMIN_NAV,
  },
  HR: {
    brandName: 'HRMS',
    brandSub: 'HR Manager',
    iconColor: 'from-primary to-emerald-600',
    accentText: 'HR Console',
    groups: COMPANY_ADMIN_NAV,
  },
  EMPLOYEE: {
    brandName: 'HRMS',
    brandSub: 'Employee Portal',
    iconColor: 'from-primary to-teal-600',
    accentText: 'Self-Service',
    groups: EMPLOYEE_NAV,
  },
};

export function AppSidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const config = ROLE_CONFIG[user.role] ?? ROLE_CONFIG['EMPLOYEE']!;
  const { brandName, brandSub, iconColor, groups } = config;

  const initials = user.email?.slice(0, 2).toUpperCase() ?? 'U';

  return (
    <TooltipProvider delayDuration={200}>
      <aside
        className={cn(
          'relative flex h-screen flex-col border-r bg-sidebar transition-[width] duration-200 ease-in-out',
          'border-sidebar-border',
          collapsed ? 'w-[72px]' : 'w-[240px]'
        )}
      >
        {/* ── Logo ─────────────────────────────────────────── */}
        <div className={cn(
          'flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-4',
          collapsed && 'justify-center px-0'
        )}>
          <div className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-bold text-white shadow-elevation-medium',
            iconColor
          )}>
            <Sparkles className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="text-sm font-bold tracking-tight text-sidebar-foreground">
                {brandName}
              </span>
              <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
                {brandSub}
              </span>
            </div>
          )}
        </div>

        {/* ── Navigation ───────────────────────────────────── */}
        <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin">
          {groups.map((group, gi) => (
            <div key={gi} className={cn('mb-2', collapsed ? 'px-2' : 'px-3')}>
              {!collapsed && group.label && (
                <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    location.pathname === item.path ||
                    (item.path !== '/' && location.pathname.startsWith(item.path));

                  const linkEl = (
                    <Link
                      key={item.name}
                      to={item.path}
                      className={cn(
                        'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                        collapsed && 'justify-center px-0 rounded-xl',
                        isActive
                          ? 'bg-accent text-accent-foreground font-semibold shadow-elevation-low'
                          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
                      )}
                    >
                      {isActive && !collapsed && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                      )}
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-all duration-150',
                          isActive ? 'text-primary' : 'text-sidebar-foreground/50 group-hover:text-sidebar-foreground'
                        )}
                      />
                      {!collapsed && (
                        <span className="truncate">{item.name}</span>
                      )}
                      {!collapsed && item.badge && (
                        <span className="ml-auto rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );

                  if (!collapsed) return <div key={item.name}>{linkEl}</div>;
                  return (
                    <Tooltip key={item.name}>
                      <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                      <TooltipContent side="right" sideOffset={12} className="font-medium">
                        {item.name}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* ── User Profile Footer ───────────────────────────── */}
        <div className="border-t border-sidebar-border p-3 space-y-1">
          {/* User info */}
          {!collapsed ? (
            <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-600 text-xs font-bold text-white shadow-elevation-low">
                {initials}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-xs font-semibold text-sidebar-foreground">
                  {user.email?.split('@')[0]}
                </span>
                <span className="truncate text-[10px] text-muted-foreground">
                  {user.role.replace('_', ' ')}
                </span>
              </div>
            </div>
          ) : null}

          {/* Collapse Toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={onToggle}
                className={cn(
                  'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                  collapsed && 'justify-center px-0'
                )}
              >
                {collapsed
                  ? <ChevronRight className="h-4 w-4" />
                  : (
                    <>
                      <ChevronLeft className="h-4 w-4" />
                      <span>Collapse</span>
                    </>
                  )
                }
              </button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" sideOffset={12}>Expand Sidebar</TooltipContent>
            )}
          </Tooltip>

          {/* Logout */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={logout}
                className={cn(
                  'flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive',
                  collapsed && 'justify-center px-0'
                )}
              >
                <LogOut className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Sign Out</span>}
              </button>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" sideOffset={12}>Sign Out</TooltipContent>
            )}
          </Tooltip>
        </div>
      </aside>
    </TooltipProvider>
  );
}
