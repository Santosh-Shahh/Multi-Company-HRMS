import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Building2, Users, FileText, CreditCard, Settings,
  ShieldAlert, LayoutDashboard, ChevronLeft, ChevronRight,
  TrendingUp, CalendarDays, UserSearch, Network, FolderCheck,
  User,
} from 'lucide-react';
import { useAuth } from '@/store/auth';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface NavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  badge?: string;
  badgeVariant?: 'emerald' | 'purple' | 'blue' | 'amber';
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export function AppSidebar() {
  const { user } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const role = user?.role ?? 'EMPLOYEE';

  const sections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        { label: 'Executive Dashboard', path: '/', icon: LayoutDashboard },
        ...(role === 'SUPER_ADMIN'
          ? [
              { label: 'Tenant Companies', path: '/companies', icon: Building2, badge: '6', badgeVariant: 'purple' as const },
              { label: 'Company Admins', path: '/company-admins', icon: Users },
              { label: 'Platform Analytics', path: '/analytics/workforce', icon: TrendingUp },
            ]
          : []),
      ],
    },
    // Core HR management views are HR/Admin-only — EMPLOYEE uses the
    // dedicated Self Service section below instead, and these routes are
    // gated the same way in App.tsx's RequireRole wrappers.
    ...(role !== 'EMPLOYEE'
      ? [
          {
            title: 'Core HR',
            items: [
              { label: 'Directory', path: '/directory', icon: Users, badge: '268', badgeVariant: 'blue' as const },
              { label: 'Departments', path: '/departments', icon: Network },
              { label: 'Attendance', path: '/attendance', icon: CalendarDays },
              { label: 'Leave Operations', path: '/leaves', icon: FileText, badge: '5', badgeVariant: 'amber' as const },
              { label: 'Payroll & Compensation', path: '/payroll', icon: CreditCard },
              { label: 'Recruitment Funnel', path: '/recruitment', icon: UserSearch, badge: '14', badgeVariant: 'emerald' as const },
            ],
          },
        ]
      : []),
    // Self-service routes are EMPLOYEE-only in App.tsx's RequireRole
    // wrappers, so only show this section for that role.
    ...(role === 'EMPLOYEE'
      ? [
          {
            title: 'Self Service',
            items: [
              { label: 'My Profile', path: '/my-profile', icon: User },
              { label: 'My Attendance', path: '/my-attendance', icon: CalendarDays },
              { label: 'My Leave', path: '/my-leaves', icon: FileText },
              { label: 'My Payslips', path: '/my-payslips', icon: CreditCard },
              { label: 'My Documents', path: '/my-documents', icon: FolderCheck },
            ],
          },
        ]
      : []),
    {
      title: 'Administration',
      items: [
        { label: 'Reports', path: '/reports', icon: FolderCheck },
        ...(role === 'SUPER_ADMIN'
          ? [{ label: 'Audit Logs', path: '/audit-logs', icon: ShieldAlert }]
          : []),
        { label: 'System Settings', path: '/settings', icon: Settings },
      ],
    },
  ];

  return (
    <TooltipProvider delayDuration={200}>
      <aside
        className={cn(
          'relative flex flex-col border-r border-border bg-card shadow-elevation-low transition-all duration-300 ease-in-out select-none z-30',
          collapsed ? 'w-20' : 'w-64'
        )}
      >
        {/* ── Sidebar Header / Logo Branding ─────────────────────── */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-teal-600 to-emerald-600 text-white shadow-elevation-medium font-extrabold text-lg">
              H
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="text-base font-extrabold tracking-tight text-foreground leading-none">
                  TeamHub <span className="text-primary font-bold text-xs">HRMS</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-1">
                  Enterprise Multi-Tenant
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-elevation-low hover:bg-muted hover:text-foreground transition-all"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* ── Navigation Links ──────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto p-3 scrollbar-thin space-y-5">
          {sections.map((sec) => (
            <div key={sec.title} className="space-y-1">
              {!collapsed && (
                <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-1.5">
                  {sec.title}
                </p>
              )}
              {sec.items.map((item) => {
                const isActive =
                  item.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.path);
                const Icon = item.icon;

                const linkContent = (
                  <Link
                    to={item.path}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-all duration-200',
                      isActive
                        ? 'bg-primary/10 text-primary shadow-elevation-low font-bold'
                        : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                    )}
                  >
                    {/* Active Left Glow Bar */}
                    {isActive && (
                      <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary shadow-glow" />
                    )}

                    <Icon
                      className={cn(
                        'h-4.5 w-4.5 shrink-0 transition-transform group-hover:scale-110',
                        isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                      )}
                    />

                    {!collapsed && (
                      <span className="truncate flex-1">{item.label}</span>
                    )}

                    {!collapsed && item.badge && (
                      <Badge
                        variant={item.badgeVariant ?? 'emerald'}
                        className="ml-auto text-[10px] px-1.5 py-0.2"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );

                if (collapsed) {
                  return (
                    <Tooltip key={item.path}>
                      <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                      <TooltipContent side="right" className="font-semibold text-xs">
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                }

                return <div key={item.path}>{linkContent}</div>;
              })}
            </div>
          ))}
        </div>

        {/* ── Sidebar Footer / User Pro Card ────────────────────── */}
        <div className="border-t border-border p-3">
          {!collapsed ? (
            <div className="rounded-2xl border border-border bg-muted/40 p-3 shadow-elevation-low flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-600 text-xs font-bold text-white shadow-elevation-low">
                  {user?.email?.slice(0, 2).toUpperCase() ?? 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-foreground truncate">{user?.email?.split('@')[0]}</p>
                  <p className="text-[10px] text-muted-foreground truncate">{user?.role?.replace('_', ' ')}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-600 text-xs font-bold text-white shadow-elevation-low">
                {user?.email?.slice(0, 2).toUpperCase() ?? 'U'}
              </div>
            </div>
          )}
        </div>
      </aside>
    </TooltipProvider>
  );
}
