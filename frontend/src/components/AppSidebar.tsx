import { Link, useLocation } from 'react-router-dom';
import {
  Building2,
  Users,
  LayoutDashboard,
  CalendarDays,
  FileText,
  CreditCard,
  Network,
  UserSearch,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth, type UserRole } from '@/store/auth';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface NavItem {
  name: string;
  path: string;
  icon: typeof LayoutDashboard;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
  { name: 'Companies', path: '/companies', icon: Building2, roles: ['SUPER_ADMIN'] },
  { name: 'Directory', path: '/directory', icon: Users, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
  { name: 'Departments', path: '/departments', icon: Network, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
  { name: 'Attendance', path: '/attendance', icon: CalendarDays, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
  { name: 'Leaves', path: '/leaves', icon: FileText, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
  { name: 'Payroll', path: '/payroll', icon: CreditCard, roles: ['COMPANY_ADMIN', 'HR', 'EMPLOYEE'] },
  { name: 'Recruitment', path: '/recruitment', icon: UserSearch, roles: ['COMPANY_ADMIN', 'HR'] },
];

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

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <TooltipProvider delayDuration={200}>
      <aside
        className={cn(
          'relative flex h-screen flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-in-out',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-blue-700 text-sm font-bold text-primary-foreground shadow-elevation-low">
            H
          </div>
          {!collapsed && (
            <span className="truncate text-[15px] font-semibold tracking-tight text-sidebar-foreground">
              HRMS <span className="text-sidebar-foreground/50">Platform</span>
            </span>
          )}
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4 scrollbar-thin">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/' && location.pathname.startsWith(item.path));

            const link = (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  collapsed && 'justify-center px-0',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground'
                )}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary" />
                )}
                <Icon className={cn('h-[18px] w-[18px] shrink-0', isActive && 'text-primary')} />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </Link>
            );

            if (!collapsed) return link;

            return (
              <Tooltip key={item.name}>
                <TooltipTrigger asChild>{link}</TooltipTrigger>
                <TooltipContent side="right" sideOffset={12}>
                  {item.name}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <button
            onClick={onToggle}
            className={cn(
              'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
              collapsed && 'justify-center px-0'
            )}
          >
            {collapsed ? <ChevronsRight className="h-[18px] w-[18px]" /> : <ChevronsLeft className="h-[18px] w-[18px]" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
