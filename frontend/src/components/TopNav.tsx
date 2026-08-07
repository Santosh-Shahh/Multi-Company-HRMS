import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Search, Bell, ChevronDown, LogOut, User, Settings, Check,
  Building2, Command, ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/store/auth';
import { MOCK_COMPANIES, NOTIFICATIONS } from '@/lib/mockData';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

// ── Breadcrumb helpers ──────────────────────────────────────────────────
const ROUTE_LABELS: Record<string, string> = {
  '': 'Dashboard',
  'companies': 'Companies',
  'company-admins': 'Company Admins',
  'analytics': 'Analytics',
  'workforce': 'Workforce',
  'payroll': 'Payroll',
  'growth': 'Growth',
  'audit-logs': 'Audit Logs',
  'reports': 'Reports',
  'settings': 'Settings',
  'directory': 'Employees',
  'departments': 'Departments',
  'attendance': 'Attendance',
  'leaves': 'Leave Management',
  'recruitment': 'Recruitment',
  'my-profile': 'My Profile',
  'my-attendance': 'My Attendance',
  'my-leaves': 'My Leave',
  'my-payslips': 'Payslips',
  'my-documents': 'Documents',
};

function useBreadcrumbs() {
  const location = useLocation();
  const parts = location.pathname.split('/').filter(Boolean);
  if (parts.length === 0) return [{ label: 'Dashboard', path: '/' }];

  const crumbs = [{ label: 'Home', path: '/' }];
  let acc = '';
  for (const part of parts) {
    acc += `/${part}`;
    crumbs.push({ label: ROUTE_LABELS[part] ?? part, path: acc });
  }
  return crumbs;
}

function NotificationDot({ kind }: { kind: 'approval' | 'system' | 'reminder' }) {
  const color =
    kind === 'approval' ? 'bg-status-warning' :
    kind === 'system' ? 'bg-series-3' : 'bg-primary';
  return <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', color)} />;
}

export function TopNav() {
  const { user, logout } = useAuth();
  const [activeCompany, setActiveCompany] = useState(MOCK_COMPANIES[0]!.id);
  const crumbs = useBreadcrumbs();
  const unreadCount = NOTIFICATIONS.filter((n) => !n.read).length;

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const currentCompany = MOCK_COMPANIES.find((c) => c.id === activeCompany) ?? MOCK_COMPANIES[0]!;
  const displayName = isSuperAdmin ? currentCompany.name : (user?.companyName ?? 'Your Company');
  const displayInitials = isSuperAdmin ? currentCompany.logoInitials : (user?.companyName?.slice(0, 2).toUpperCase() ?? 'CO');
  const firstName = user?.email?.split('@')[0]?.split('.')?.[0] ?? 'User';
  const userInitials = user?.email?.slice(0, 2).toUpperCase() ?? 'U';

  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border bg-card/90 px-6 backdrop-blur-md shadow-elevation-low">

      {/* ── Breadcrumbs ─────────────────────────────────────── */}
      <nav className="hidden items-center gap-1 text-sm md:flex">
        {crumbs.map((crumb, i) => (
          <span key={crumb.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50" />}
            {i === crumbs.length - 1 ? (
              <span className="font-semibold text-foreground">{crumb.label}</span>
            ) : (
              <Link
                to={crumb.path}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </nav>

      {/* ── Search ──────────────────────────────────────────── */}
      <div className="relative ml-auto max-w-sm flex-1 hidden sm:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          className={cn(
            'h-9 w-full rounded-xl border border-border bg-muted/60 pl-9 pr-12',
            'text-sm placeholder:text-muted-foreground',
            'transition-all focus:border-primary/50 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/20',
          )}
          placeholder="Search employees, leaves, payroll…"
        />
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
          <Command className="h-3 w-3 text-muted-foreground/60" />
          <span className="text-[10px] text-muted-foreground/60">K</span>
        </div>
      </div>

      <div className="flex items-center gap-2">

        {/* ── Company Switcher (Super Admin only) ─────────── */}
        {isSuperAdmin && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 text-sm font-medium shadow-elevation-low transition-all hover:bg-muted hover:shadow-elevation-medium">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent text-[10px] font-bold text-accent-foreground">
                  {displayInitials}
                </span>
                <span className="hidden max-w-[120px] truncate lg:block">{displayName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              <DropdownMenuLabel className="text-xs text-muted-foreground">Switch Company View</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {MOCK_COMPANIES.map((company) => (
                <DropdownMenuItem
                  key={company.id}
                  onClick={() => setActiveCompany(company.id)}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-[10px] font-bold text-accent-foreground">
                      {company.logoInitials}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-medium">{company.name}</span>
                      <span className="text-xs text-muted-foreground">{company.employees} employees · {company.industry}</span>
                    </span>
                  </span>
                  {company.id === activeCompany && <Check className="h-4 w-4 text-primary" />}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/companies" className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="h-4 w-4" />
                  View all companies
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {/* ── Notifications ─────────────────────────────────── */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground shadow-elevation-low transition-all hover:bg-muted hover:text-foreground hover:shadow-elevation-medium">
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-3 py-2.5">
              <span className="text-sm font-semibold text-foreground">Notifications</span>
              <Badge variant="info" className="text-[10px] px-2">{unreadCount} new</Badge>
            </div>
            <DropdownMenuSeparator />
            <div className="max-h-72 overflow-y-auto scrollbar-thin">
              {NOTIFICATIONS.map((note) => (
                <DropdownMenuItem key={note.id} className="flex items-start gap-3 whitespace-normal py-3 px-3">
                  <NotificationDot kind={note.kind} />
                  <span className="flex flex-col gap-0.5">
                    <span className={cn('text-sm leading-snug', note.read ? 'text-muted-foreground' : 'font-medium text-foreground')}>
                      {note.title}
                    </span>
                    <span className="text-xs text-muted-foreground">{note.detail}</span>
                    <span className="text-[11px] text-muted-foreground/60">{note.timestamp}</span>
                  </span>
                </DropdownMenuItem>
              ))}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center py-2.5 text-sm font-medium text-primary">
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* ── Profile Menu ──────────────────────────────────── */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2.5 rounded-xl border border-border bg-background py-1.5 pl-1.5 pr-3 shadow-elevation-low transition-all hover:bg-muted hover:shadow-elevation-medium">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary to-emerald-600 text-xs font-bold text-white shadow-elevation-low">
                {userInitials}
              </span>
              <span className="hidden flex-col items-start leading-tight sm:flex">
                <span className="text-sm font-semibold text-foreground capitalize">{firstName}</span>
                <span className="text-[10px] text-muted-foreground capitalize">{user?.role?.replace('_', ' ').toLowerCase()}</span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold">{user?.email}</span>
                <span className="text-xs font-normal text-muted-foreground capitalize">
                  {user?.role?.replace('_', ' ').toLowerCase()}
                  {user?.companyName ? ` · ${user.companyName}` : ''}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              My Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
