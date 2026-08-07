import { RECENT_ACTIVITY } from '@/lib/mockData';
import { GlobalActivityCenter } from '@/components/GlobalActivityCenter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Filter, Download, ShieldAlert, KeyRound, UserCheck, Lock } from 'lucide-react';

export default function AuditLogs() {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="purple" className="px-2.5 py-0.5 text-xs font-semibold">
              Platform Security
            </Badge>
            <span className="text-xs text-muted-foreground">• System Audit Trail</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Security &amp; System Audit Logs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete, immutable audit trail of administrative actions, authentication attempts, payroll approvals, and role updates.
          </p>
        </div>

        <div className="flex gap-2 self-start sm:self-auto">
          <Button variant="outline" size="sm" className="gap-2 border-border">
            <Filter className="h-4 w-4" /> Filter Logs
          </Button>
          <Button size="sm" className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold">
            <Download className="h-4 w-4" /> Export CSV Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Logged Events Today</p>
            <p className="text-xl font-bold text-foreground mt-0.5 tabular-nums">1,248</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Successful Logins</p>
            <p className="text-xl font-bold text-emerald-600 mt-0.5 tabular-nums">99.4%</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Failed Auth Attempts</p>
            <p className="text-xl font-bold text-rose-600 mt-0.5 tabular-nums">4</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4 shadow-elevation-low flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">SOC2 Retention</p>
            <p className="text-xl font-bold text-blue-600 mt-0.5 tabular-nums">365 Days</p>
          </div>
        </div>
      </div>

      <Card className="rounded-2xl border border-border p-6 shadow-elevation-low">
        <h2 className="text-base font-semibold text-foreground mb-4">Real-Time Audit Stream</h2>
        <GlobalActivityCenter items={RECENT_ACTIVITY} />
      </Card>
    </div>
  );
}
