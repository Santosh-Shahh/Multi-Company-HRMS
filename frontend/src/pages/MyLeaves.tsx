import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressRing } from '@/components/ProgressRing';
import { StatusBadge } from '@/components/StatusBadge';
import { Plus, Calendar, Clock, CheckCircle2 } from 'lucide-react';
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

export default function MyLeaves() {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
              Employee Portal
            </Badge>
            <span className="text-xs text-muted-foreground">• Leave Applications</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Leave Requests &amp; Quotas
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Apply for time off, track approval status, and view remaining annual leave balances.
          </p>
        </div>

        <Button onClick={() => setOpen(true)} className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-semibold self-start sm:self-auto">
          <Plus className="h-4 w-4" /> Apply for Leave
        </Button>
      </div>

      {/* Progress Ring Quotas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Annual Leave</p>
            <p className="text-2xl font-bold text-foreground mt-1">10 / 15 Days</p>
            <p className="text-xs text-emerald-600 font-medium mt-0.5">5 Days Used</p>
          </div>
          <ProgressRing value={66.7} size={64} strokeWidth={6} color="hsl(158 64% 38%)" label="67%" />
        </Card>

        <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Sick Leave</p>
            <p className="text-2xl font-bold text-foreground mt-1">8 / 10 Days</p>
            <p className="text-xs text-blue-600 font-medium mt-0.5">2 Days Used</p>
          </div>
          <ProgressRing value={80} size={64} strokeWidth={6} color="hsl(213 72% 52%)" label="80%" />
        </Card>

        <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Casual Leave</p>
            <p className="text-2xl font-bold text-foreground mt-1">6 / 8 Days</p>
            <p className="text-xs text-amber-600 font-medium mt-0.5">2 Days Used</p>
          </div>
          <ProgressRing value={75} size={64} strokeWidth={6} color="hsl(41 96% 54%)" label="75%" />
        </Card>
      </div>

      {/* History */}
      <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low space-y-4">
        <h3 className="text-base font-semibold text-foreground">My Leave Request History</h3>
        <div className="space-y-3">
          {[
            { type: 'Annual Leave', dates: 'Aug 20 – Aug 22, 2026 (3 days)', reason: 'Summer vacation with family', status: 'PENDING' as const },
            { type: 'Casual Leave', dates: 'Jul 14, 2026 (1 day)', reason: 'Personal household errand', status: 'APPROVED' as const },
            { type: 'Sick Leave', dates: 'Jun 02 – Jun 03, 2026 (2 days)', reason: 'Viral fever & doctor rest recommendation', status: 'APPROVED' as const },
          ].map((l, i) => (
            <div key={i} className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-foreground">{l.type}</span>
                  <span className="text-xs text-muted-foreground">• {l.dates}</span>
                </div>
                <p className="text-xs text-muted-foreground">Reason: {l.reason}</p>
              </div>
              <StatusBadge status={l.status} />
            </div>
          ))}
        </div>
      </Card>

      {/* Apply Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for Time Off</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="type">Leave Type</Label>
              <Select id="type">
                <option value="ANNUAL">Annual Leave</option>
                <option value="SICK">Sick Leave</option>
                <option value="CASUAL">Casual Leave</option>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start">Start Date</Label>
                <Input id="start" type="date" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end">End Date</Label>
                <Input id="end" type="date" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="r">Reason</Label>
              <Input id="r" placeholder="Brief reason for time off..." />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)} className="bg-emerald-600 hover:bg-emerald-700">Submit Application</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
