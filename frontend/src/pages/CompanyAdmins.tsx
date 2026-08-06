import { useState } from 'react';
import { Search, UserPlus, MoreHorizontal, Mail } from 'lucide-react';
import { COMPANY_ADMINS, MOCK_COMPANIES } from '@/lib/mockData';
import { COMPANY_LOGO_STYLES } from '@/lib/companyStyles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Badge variant="purple" className="px-2.5 py-0.5 text-xs font-semibold">
              Super Admin
            </Badge>
            <span className="text-xs text-muted-foreground">· Tenant account owners</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Company Admins</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            The HR administrators managing each company's account across the platform.
          </p>
        </div>
        <Button className="gap-2">
          <UserPlus className="h-4 w-4" /> Invite admin
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search by name, email, or company"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-elevation-low">
        {filtered.length === 0 ? (
          <EmptyState message="No admins match your search." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Admin</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Access</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((admin) => (
                <TableRow key={admin.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
                        {admin.initials}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-foreground">{admin.name}</div>
                        <div className="truncate text-xs text-muted-foreground">{admin.title}</div>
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
                      <span className="text-sm text-muted-foreground">{admin.company}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={admin.permissions === 'Full access' ? 'success' : 'warning'}>
                      {admin.permissions}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={admin.status === 'ACTIVE' ? 'success' : 'info'}>
                      {admin.status === 'ACTIVE' ? 'Active' : 'Invited'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{admin.lastActive}</TableCell>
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
                          {admin.status === 'INVITED' ? 'Resend invite' : 'Email admin'}
                        </DropdownMenuItem>
                        <DropdownMenuItem>View company</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive">
                          Revoke access
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
