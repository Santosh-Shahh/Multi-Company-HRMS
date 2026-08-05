import { RECENT_ACTIVITY } from '@/lib/mockData';
import { GlobalActivityCenter } from '@/components/GlobalActivityCenter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Filter, Download } from 'lucide-react';

export default function AuditLogs() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="purple" className="px-2.5 py-0.5 text-xs font-semibold">
              Platform Security
            </Badge>
            <span className="text-xs text-muted-foreground">• System Audit Trail</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Security & Audit Logs
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete audit trail of all administrative events, user logins, data modifications, and security actions across all tenants.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="h-4 w-4" /> Filter Logs
          </Button>
          <Button size="sm" className="gap-2">
            <Download className="h-4 w-4" /> Export Security Report
          </Button>
        </div>
      </div>

      <GlobalActivityCenter items={RECENT_ACTIVITY} />
    </div>
  );
}
