import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, Building2, Users, FileText, CreditCard, CalendarDays,
  Settings, ShieldAlert, Sparkles, X, ArrowRight,
  TrendingUp, Network, UserSearch, FolderCheck,
} from 'lucide-react';
import { MOCK_COMPANIES, MOCK_EMPLOYEES } from '@/lib/mockData';
import { useAuth, type UserRole } from '@/store/auth';

interface CommandItem {
  id: string;
  title: string;
  category: 'Navigation' | 'Companies' | 'Employees' | 'Quick Actions';
  icon: typeof Search;
  path?: string;
  action?: () => void;
  detail?: string;
  roles?: UserRole[];
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
        else setQuery('');
      }
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  if (!open) return null;

  const ALL_NAV_COMMANDS: CommandItem[] = [
    { id: 'nav-home', title: 'Go to Executive Dashboard', category: 'Navigation', icon: TrendingUp, path: '/' },
    { id: 'nav-companies', title: 'View Tenant Companies', category: 'Navigation', icon: Building2, path: '/companies', roles: ['SUPER_ADMIN'] },
    { id: 'nav-directory', title: 'Employee Directory', category: 'Navigation', icon: Users, path: '/directory' },
    { id: 'nav-attendance', title: 'Attendance Logs & Timesheets', category: 'Navigation', icon: CalendarDays, path: '/attendance' },
    { id: 'nav-leaves', title: 'Leave Management Console', category: 'Navigation', icon: FileText, path: '/leaves' },
    { id: 'nav-payroll', title: 'Payroll Operations & Payslips', category: 'Navigation', icon: CreditCard, path: '/payroll' },
    { id: 'nav-recruitment', title: 'Recruitment Funnel & Pipeline', category: 'Navigation', icon: UserSearch, path: '/recruitment', roles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR'] },
    { id: 'nav-departments', title: 'Departments & Organizational Chart', category: 'Navigation', icon: Network, path: '/departments' },
    { id: 'nav-reports', title: 'Analytics Reports', category: 'Navigation', icon: FolderCheck, path: '/reports', roles: ['SUPER_ADMIN', 'COMPANY_ADMIN', 'HR'] },
    { id: 'nav-audit', title: 'Security Audit Logs', category: 'Navigation', icon: ShieldAlert, path: '/audit-logs', roles: ['SUPER_ADMIN'] },
    { id: 'nav-settings', title: 'System Settings & Preferences', category: 'Navigation', icon: Settings, path: '/settings' },
  ];

  const NAV_COMMANDS = ALL_NAV_COMMANDS.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role))
  );

  const COMPANY_COMMANDS: CommandItem[] = MOCK_COMPANIES.slice(0, 5).map((c) => ({
    id: `co-${c.id}`,
    title: c.name,
    category: 'Companies',
    icon: Building2,
    path: '/companies',
    detail: `${c.employees} employees · ${c.industry}`,
  }));

  const EMPLOYEE_COMMANDS: CommandItem[] = MOCK_EMPLOYEES.slice(0, 6).map((e) => ({
    id: `emp-${e.id}`,
    title: e.name,
    category: 'Employees',
    icon: Users,
    path: '/directory',
    detail: `${e.role} · ${e.company}`,
  }));

  const ALL_ITEMS = [...NAV_COMMANDS, ...COMPANY_COMMANDS, ...EMPLOYEE_COMMANDS];

  const filtered = query.trim()
    ? ALL_ITEMS.filter((item) =>
        `${item.title} ${item.category} ${item.detail ?? ''}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())
      )
    : ALL_ITEMS;

  const handleSelect = (item: CommandItem) => {
    if (item.path) navigate(item.path);
    if (item.action) item.action();
    onClose();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filtered[activeIndex];
      if (item) handleSelect(item);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-950/60 backdrop-blur-md animate-fade-in-up">
      <div
        className="fixed inset-0"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-card shadow-elevation-high text-foreground z-10 animate-scale-in"
      >
        {/* Search Bar Input */}
        <div className="flex items-center border-b border-border px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-primary mr-3" />
          <input
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls="command-palette-results"
            aria-activedescendant={filtered[activeIndex] ? `cmd-item-${filtered[activeIndex].id}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Type a command, employee name, company, or page route…"
            className="w-full bg-transparent text-base placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            onClick={onClose}
            aria-label="Close command palette"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results List */}
        <div id="command-palette-results" role="listbox" className="max-h-96 overflow-y-auto p-3 scrollbar-thin space-y-3">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No matching commands or results found for &ldquo;<span className="font-semibold text-foreground">{query}</span>&rdquo;.
            </div>
          ) : (
            ['Navigation', 'Companies', 'Employees'].map((cat) => {
              const catItems = filtered.filter((i) => i.category === cat);
              if (catItems.length === 0) return null;
              return (
                <div key={cat} className="space-y-1">
                  <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60">
                    {cat}
                  </p>
                  {catItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = filtered[activeIndex]?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        id={`cmd-item-${item.id}`}
                        role="option"
                        aria-selected={isActive}
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setActiveIndex(filtered.findIndex((f) => f.id === item.id))}
                        className={`group flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-left text-sm transition-all hover:bg-accent hover:text-accent-foreground ${
                          isActive ? 'bg-accent text-accent-foreground' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                            <Icon className="h-4.5 w-4.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold truncate">{item.title}</p>
                            {item.detail && (
                              <p className="text-xs text-muted-foreground truncate">{item.detail}</p>
                            )}
                          </div>
                        </div>
                        <ArrowRight className={`h-4 w-4 shrink-0 transition-opacity text-primary ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`} />
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex items-center justify-between border-t border-border bg-muted/40 px-5 py-2.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-semibold">↵</kbd> select
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-semibold">esc</kbd> close
            </span>
          </div>
          <span className="flex items-center gap-1 text-primary font-semibold">
            <Sparkles className="h-3.5 w-3.5" /> Multi-Tenant Command Palette
          </span>
        </div>
      </div>
    </div>
  );
}
