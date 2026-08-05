import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';

export default function MyLeaves() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
              Employee Portal
            </Badge>
            <span className="text-xs text-muted-foreground">• Leave Applications</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Leave Requests & Balance
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Apply for time off, view approval statuses, and check remaining leave quotas.
          </p>
        </div>

        <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="h-4 w-4" /> Apply for Leave
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-border shadow-elevation-low">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">Casual Leave</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">14 / 18 Days</div>
            <p className="text-xs text-muted-foreground mt-1">4 Days Used</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-elevation-low">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">Sick Leave</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">8 / 10 Days</div>
            <p className="text-xs text-muted-foreground mt-1">2 Days Used</p>
          </CardContent>
        </Card>

        <Card className="border-border shadow-elevation-low">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase">Paid Annual Leave</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">12 / 15 Days</div>
            <p className="text-xs text-muted-foreground mt-1">3 Days Used</p>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low space-y-4">
        <h3 className="text-base font-semibold text-foreground">My Leave Request History</h3>
        <div className="space-y-3">
          {[
            { type: 'Annual Leave', dates: 'Aug 20 – Aug 22 (3 days)', reason: 'Family vacation', status: 'PENDING' },
            { type: 'Casual Leave', dates: 'Jul 14 (1 day)', reason: 'Personal work', status: 'APPROVED' },
            { type: 'Sick Leave', dates: 'Jun 02 – Jun 03 (2 days)', reason: 'Fever', status: 'APPROVED' },
          ].map((l, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/20">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-foreground">{l.type}</span>
                  <span className="text-xs text-muted-foreground">• {l.dates}</span>
                </div>
                <p className="text-xs text-muted-foreground">Reason: {l.reason}</p>
              </div>
              <Badge variant={l.status === 'APPROVED' ? 'emerald' : l.status === 'PENDING' ? 'warning' : 'destructive'}>
                {l.status}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
