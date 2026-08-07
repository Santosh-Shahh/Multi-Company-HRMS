import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import {
  Search, Bell, ChevronDown, LogOut, User, Settings, Check,
  Building2, Command, ChevronRight, Sun, Moon, Laptop,
  UserPlus, FileText, Plus, CheckCheck, Zap
} from 'lucide-react';
import { useAuth } from '@/store/auth';
import { useTheme } from '@/store/theme';
import { MOCK_COMPANIES, NOTIFICATIONS } from '@/lib/mockData';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { CommandPalette } from '@/components/CommandPalette';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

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
    kind === 'approval' ? 'bg-amber-500' :
    kind === 'system' ? 'bg-blue-500' : 'bg-emerald-500';
  return <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', color)} />;
}

export function TopNav() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeCompany, setActiveCompany] = useState(MOCK_COMPANIES[0]!.id);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [lastUpdated, setLastUpdated] = useState('Just now');
  const crumbs = useBreadcrumbs();

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const timer = setInterval(() => {
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const currentCompany = MOCK_COMPANIES.find((c) => c.id === activeCompany) ?? MOCK_COMPANIES[0]!;
  const displayName = isSuperAdmin ? currentCompany.name : (user?.companyName ?? 'Your Company');
  const displayInitials = isSuperAdmin ? currentCompany.logoInitials : (user?.companyName?.slice(0, 2).toUpperCase() ?? 'CO');
  const firstName = user?.email?.split('@')[0]?.split('.')?.[0] ?? 'User';
  const userInitials = user?.email?.slice(0, 2).toUpperCase() ?? 'U';

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-border bg-card/90 px-6 backdrop-blur-md shadow-elevation-low transition-colors">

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

        {/* ── Search / Command Palette Trigger ────────────────── */}
        <div className="relative ml-auto max-w-sm flex-1 hidden sm:block">
          <button
            onClick={() => setCmdOpen(true)}
            className={cn(
              'flex h-9 w-full items-center justify-between rounded-xl border border-border bg-muted/60 px-3',
              'text-sm text-muted-foreground hover:border-primary/40 hover:bg-muted transition-all',
            )}
          >
            <span className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <span>Search employees, companies, or commands…</span>
            </span>
            <span className="flex items-center gap-0.5 rounded-lg border border-border bg-card px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              <Command className="h-3 w-3" /> K
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2.5">

          {/* ── Live Status Indicator ─────────────────────────── */}
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-border bg-muted/30 px-3 py-1 text-xs text-muted-foreground">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-medium text-foreground">Live</span>
            <span className="text-muted-foreground/60">• Updated {lastUpdated}</span>
          </div>

          {/* ── Quick Actions Menu ─────────────────────────────── */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex h-9 items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-3 text-xs font-semibold text-primary transition-all hover:bg-primary/20 shadow-elevation-low">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Quick Actions</span>
                <ChevronDown className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="text-xs text-muted-foreground">Create &amp; Add</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/directory" className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-emerald-600" /> Add New Employee
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/leaves" className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" /> Submit Leave Request
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/recruitment" className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-amber-600" /> Post Job Vacancy
                </Link>
              </DropdownMenuItem>
              {isSuperAdmin && (
                <DropdownMenuItem asChild>
                  <Link to="/companies" className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-purple-600" /> Onboard Tenant Company
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* ── Theme Switcher ─────────────────────────────────── */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button aria-label="Toggle theme" className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-elevation-low transition-all hover:bg-muted hover:text-foreground">
                {theme === 'dark' ? <Moon className="h-4 w-4 text-amber-400" /> : theme === 'light' ? <Sun className="h-4 w-4 text-amber-500" /> : <Laptop className="h-4 w-4" />}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
              <DropdownMenuItem onClick={() => setTheme('light')} className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Sun className="h-4 w-4 text-amber-500" /> Light</span>
                {theme === 'light' && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('dark')} className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Moon className="h-4 w-4 text-amber-400" /> Dark</span>
                {theme === 'dark' && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme('system')} className="flex items-center justify-between">
                <span className="flex items-center gap-2"><Laptop className="h-4 w-4 text-muted-foreground" /> System</span>
                {theme === 'system' && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* ── Company Switcher (Super Admin only) ─────────── */}
          {isSuperAdmin && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 text-sm font-semibold shadow-elevation-low transition-all hover:bg-muted">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/10 text-[10px] font-bold text-emerald-600">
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
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-[10px] font-bold text-emerald-600">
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

          {/* ── Notifications Drawer ───────────────────────────── */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-elevation-low transition-all hover:bg-muted hover:text-foreground"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-bold text-white shadow-elevation-low">
                    {unreadCount}
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="flex items-center justify-between px-3 py-2.5">
                <span className="text-sm font-bold text-foreground">Notifications</span>
                <div className="flex items-center gap-2">
                  <Badge variant="info" className="text-[10px] px-2">{unreadCount} new</Badge>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-primary hover:underline flex items-center gap-1 font-semibold"
                    >
                      <CheckCheck className="h-3 w-3" /> Read all
                    </button>
                  )}
                </div>
              </div>
              <DropdownMenuSeparator />
              <div className="max-h-72 overflow-y-auto scrollbar-thin">
                {notifications.map((note) => (
                  <DropdownMenuItem key={note.id} className="flex items-start gap-3 whitespace-normal py-3 px-3">
                    <NotificationDot kind={note.kind} />
                    <span className="flex flex-col gap-0.5">
                      <span className={cn('text-sm leading-snug', note.read ? 'text-muted-foreground' : 'font-semibold text-foreground')}>
                        {note.title}
                      </span>
                      <span className="text-xs text-muted-foreground">{note.detail}</span>
                      <span className="text-[11px] text-muted-foreground/60">{note.timestamp}</span>
                    </span>
                  </DropdownMenuItem>
                ))}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="justify-center py-2.5 text-sm font-semibold text-primary">
                View notification center
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* ── Profile Menu ──────────────────────────────────── */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2.5 rounded-xl border border-border bg-card py-1.5 pl-1.5 pr-3 shadow-elevation-low transition-all hover:bg-muted">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-600 text-xs font-bold text-white shadow-elevation-low">
                  {userInitials}
                </span>
                <span className="hidden flex-col items-start leading-tight sm:flex">
                  <span className="text-sm font-bold text-foreground capitalize">{firstName}</span>
                  <span className="text-[10px] text-muted-foreground capitalize">{user?.role?.replace('_', ' ').toLowerCase()}</span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-bold">{user?.email}</span>
                  <span className="text-xs font-normal text-muted-foreground capitalize">
                    {user?.role?.replace('_', ' ').toLowerCase()}
                    {user?.companyName ? ` · ${user.companyName}` : ''}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/my-profile" className="flex items-center gap-2">
                  <User className="h-4 w-4" /> My Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" /> System Settings
                </Link>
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

      {/* Command Palette Modal */}
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}
