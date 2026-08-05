import { useState } from 'react';
import { Search, Bell, ChevronDown, LogOut, User, Settings, Check, Building2 } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { titleCase } from '@/lib/format';
import { MOCK_COMPANIES } from '@/lib/mockData';
import { NOTIFICATIONS } from '@/lib/mockData';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

function NotificationDot({ kind }: { kind: 'approval' | 'system' | 'reminder' }) {
  const color =
    kind === 'approval' ? 'bg-status-warning' : kind === 'system' ? 'bg-series-1' : 'bg-series-3';
  return <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', color)} />;
}

export function TopNav() {
  const { user, logout } = useAuth();
  const [activeCompany, setActiveCompany] = useState(MOCK_COMPANIES[0]!.id);
  const unreadCount = NOTIFICATIONS.filter((n) => !n.read).length;

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const currentCompany = MOCK_COMPANIES.find((c) => c.id === activeCompany) ?? MOCK_COMPANIES[0]!;
  const displayCompanyName = isSuperAdmin ? currentCompany.name : (user?.companyName ?? 'Your company');

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border bg-card/80 px-6 backdrop-blur-md">
      {/* Company switcher */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              'flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium shadow-elevation-low transition-colors hover:bg-muted',
              !isSuperAdmin && 'cursor-default hover:bg-background'
            )}
            disabled={!isSuperAdmin}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-[10px] font-bold text-accent-foreground">
              {isSuperAdmin ? currentCompany.logoInitials : (user?.companyName?.slice(0, 2).toUpperCase() ?? 'CO')}
            </span>
            <span className="max-w-[140px] truncate">{displayCompanyName}</span>
            {isSuperAdmin && <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
          </button>
        </DropdownMenuTrigger>
        {isSuperAdmin && (
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel className="text-xs text-muted-foreground">Switch company</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {MOCK_COMPANIES.map((company) => (
              <DropdownMenuItem
                key={company.id}
                onClick={() => setActiveCompany(company.id)}
                className="flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-[10px] font-bold text-accent-foreground">
                    {company.logoInitials}
                  </span>
                  <span className="flex flex-col">
                    <span className="text-sm">{company.name}</span>
                    <span className="text-xs text-muted-foreground">{company.employees} employees</span>
                  </span>
                </span>
                {company.id === activeCompany && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-sm text-muted-foreground">
              <Building2 className="mr-2 h-4 w-4" />
              View all companies
            </DropdownMenuItem>
          </DropdownMenuContent>
        )}
      </DropdownMenu>

      {/* Search */}
      <div className="relative ml-2 max-w-md flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-9 border-none bg-muted pl-9 shadow-none focus-visible:ring-1"
          placeholder="Search employees, departments, requests…"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <Bell className="h-[18px] w-[18px]" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-semibold text-destructive-foreground">
                  {unreadCount}
                </span>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-2 py-1.5">
              <DropdownMenuLabel className="p-0 text-sm">Notifications</DropdownMenuLabel>
              <Badge variant="info">{unreadCount} new</Badge>
            </div>
            <DropdownMenuSeparator />
            <div className="max-h-80 overflow-y-auto scrollbar-thin">
              {NOTIFICATIONS.map((note) => (
                <DropdownMenuItem key={note.id} className="flex items-start gap-2.5 whitespace-normal py-2.5">
                  <NotificationDot kind={note.kind} />
                  <span className="flex flex-col gap-0.5">
                    <span className={cn('text-sm leading-snug', note.read ? 'text-muted-foreground' : 'font-medium text-foreground')}>
                      {note.title}
                    </span>
                    <span className="text-xs text-muted-foreground">{note.detail}</span>
                    <span className="text-[11px] text-muted-foreground/70">{note.timestamp}</span>
                  </span>
                </DropdownMenuItem>
              ))}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center text-sm text-primary">
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-muted">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-blue-700 text-xs font-semibold text-primary-foreground">
                {user?.email?.slice(0, 2).toUpperCase() ?? 'U'}
              </span>
              <span className="hidden flex-col items-start leading-tight sm:flex">
                <span className="text-sm font-medium">{user ? titleCase(user.role) : ''}</span>
                <span className="max-w-[140px] truncate text-xs text-muted-foreground">{user?.email}</span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{user?.email}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {user ? titleCase(user.role) : ''} {user?.companyName ? `· ${user.companyName}` : ''}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              My profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
