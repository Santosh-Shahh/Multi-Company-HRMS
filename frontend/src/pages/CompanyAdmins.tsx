import { useState } from 'react';
import { Search, UserPlus, MoreHorizontal, Mail, ShieldCheck, Building2, UserCog } from 'lucide-react';
import { COMPANY_ADMINS, MOCK_COMPANIES } from '@/lib/mockData';
import { COMPANY_LOGO_STYLES } from '@/lib/companyStyles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { EmptyState } from '@/components/PageHeader';

export default function CompanyAdmins() {
  const [search, setSearch] = useState('');

  const term = search.trim().toLowerCase();
  const filtered = term
    ? COMPANY_ADMINS.filter((admin) =>
        `${admin.name} ${admin.email} ${admin.company} ${admin.title}`.toLowerCase().includes(term)
      )
    : COMPANY_ADMINS;

  const companyAccent = (companyId: string) =>
    MOCK_COMPANIES.find((c) => c.id === companyId)?.logoAccent ?? 'series-1';

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge variant="purple" className="px-2.5 py-0.5 text-xs font-semibold">
              Super Admin
            </Badge>
            <span className="text-xs text-muted-foreground">· Tenant Account Owners</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Company Administrators</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            HR administrators and company managers authorized to oversee tenant organizations.
          </p>
        </div>
        <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold self-start sm:self-auto">
          <UserPlus className="h-4 w-4" /> Invite Admin
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
            <UserCog className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total HR Admins</p>
            <p className="text-xl font-bold text-foreground mt-0.5 tabular-nums">{COMPANY_ADMINS.length}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Full Permissions</p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5 tabular-nums">
              {COMPANY_ADMINS.filter(a => a.permissions === 'Full access').length}
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Companies Covered</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">{MOCK_COMPANIES.length}</p>
          </div>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          aria-label="Search company admins by name, email, or company"
          placeholder="Search by name, email, or company…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card className="rounded-2xl border border-border shadow-elevation-low overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState message="No admins match your search." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Administrator</TableHead>
                <TableHead>Tenant Company</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Account Status</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((admin) => (
                <TableRow key={admin.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-600 text-xs font-bold text-white shadow-elevation-low">
                        {admin.initials}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-foreground">{admin.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{admin.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${COMPANY_LOGO_STYLES[companyAccent(admin.companyId)]}`}
                      >
                        {admin.company.slice(0, 2).toUpperCase()}
                      </span>
                      <span className="text-sm font-medium text-foreground">{admin.company}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={admin.permissions === 'Full access' ? 'success' : 'warning'} className="text-[10px] px-2">
                      {admin.permissions}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={admin.status === 'ACTIVE' ? 'success' : 'info'} className="text-[10px] px-2">
                      {admin.status === 'ACTIVE' ? 'Active' : 'Invited'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{admin.lastActive}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem>
                          <Mail className="mr-2 h-4 w-4" />
                          {admin.status === 'INVITED' ? 'Resend Invite' : 'Send Message'}
                        </DropdownMenuItem>
                        <DropdownMenuItem>View Tenant Company</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive">
                          Revoke Access
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
