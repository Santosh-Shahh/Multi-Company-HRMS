import { Link, useLocation } from 'react-router-dom';
import {
  Building2, Users, LayoutDashboard, CalendarDays, FileText,
  CreditCard, Network, UserSearch, ChevronsLeft, ChevronsRight,
  BarChart3, ShieldAlert, User, FolderCheck, Settings,
  UserCog,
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
      { name: 'Workforce Analytics', path: '/analytics/workforce', icon: Users, roles: ['SUPER_ADMIN'] },
      { name: 'Payroll Analytics', path: '/analytics/payroll', icon: CreditCard, roles: ['SUPER_ADMIN'] },
      { name: 'Growth Analytics', path: '/analytics/growth', icon: BarChart3, roles: ['SUPER_ADMIN'] },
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
      { name: 'Leaves', path: '/leaves', icon: FileText, roles: ['COMPANY_ADMIN', 'HR'] },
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
    ],
  },
  {
    label: '',
    items: [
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
      { name: 'Leaves', path: '/my-leaves', icon: FileText, roles: ['EMPLOYEE'] },
      { name: 'Payslips', path: '/my-payslips', icon: CreditCard, roles: ['EMPLOYEE'] },
      { name: 'Documents', path: '/my-documents', icon: FolderCheck, roles: ['EMPLOYEE'] },
      { name: 'Settings', path: '/settings', icon: Settings, roles: ['EMPLOYEE'] },
    ],
  },
];

const ROLE_CONFIG: Record<string, {
  label: string;
  sublabel: string;
  accentClass: string;
  iconChar: string;
  groups: NavGroup[];
}> = {
  SUPER_ADMIN: {
    label: 'HRMS Platform',
    sublabel: 'Super Admin Console',
    accentClass: 'from-violet-600 to-blue-700',
    iconChar: '⚡',
    groups: SUPER_ADMIN_NAV,
  },
  COMPANY_ADMIN: {
    label: 'HRMS Platform',
    sublabel: 'HR Operations Console',
    accentClass: 'from-blue-600 to-cyan-600',
    iconChar: '🏢',
    groups: COMPANY_ADMIN_NAV,
  },
  HR: {
    label: 'HRMS Platform',
    sublabel: 'HR Operations Console',
    accentClass: 'from-blue-600 to-cyan-600',
    iconChar: '🏢',
    groups: COMPANY_ADMIN_NAV,
  },
  EMPLOYEE: {
    label: 'HRMS Platform',
    sublabel: 'Employee Self-Service',
    accentClass: 'from-emerald-600 to-teal-600',
    iconChar: '👤',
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
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const config = ROLE_CONFIG[user.role] ?? ROLE_CONFIG['EMPLOYEE']!;
  const { label, sublabel, accentClass, groups } = config;

  return (
    <TooltipProvider delayDuration={200}>
      <aside
        className={cn(
          'relative flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-in-out',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {/* Logo + Brand */}
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-4">
          <div className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-sm font-bold text-white shadow-elevation-low',
            accentClass
          )}>
            H
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
                {label}
              </span>
              <span className="truncate text-[10px] font-medium text-sidebar-foreground/50 uppercase tracking-wider">
                {sublabel}
              </span>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 scrollbar-thin">
          {groups.map((group, groupIndex) => (
            <div key={groupIndex} className="mb-1 px-3">
              {!collapsed && group.label && (
                <p className="mb-1 mt-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/30 first:mt-1">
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
                        'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150',
                        collapsed && 'justify-center px-0',
                        isActive
                          ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
                      )}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                      )}
                      <Icon className={cn('h-[18px] w-[18px] shrink-0 transition-transform group-hover:scale-105', isActive && 'text-primary')} />
                      {!collapsed && <span className="truncate">{item.name}</span>}
                      {!collapsed && item.badge && (
                        <span className="ml-auto rounded-full bg-primary/20 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );

                  if (!collapsed) return linkEl;
                  return (
                    <Tooltip key={item.name}>
                      <TooltipTrigger asChild>{linkEl}</TooltipTrigger>
                      <TooltipContent side="right" sideOffset={12}>{item.name}</TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Collapse Toggle */}
        <div className="border-t border-sidebar-border p-3">
          <button
            onClick={onToggle}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
              collapsed && 'justify-center px-0'
            )}
          >
            {collapsed ? <ChevronsRight className="h-[18px] w-[18px]" /> : <ChevronsLeft className="h-[18px] w-[18px]" />}
            {!collapsed && <span>Collapse Sidebar</span>}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
