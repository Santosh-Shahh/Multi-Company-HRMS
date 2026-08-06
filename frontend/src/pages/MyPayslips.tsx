import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/format';

export default function MyPayslips() {
  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
            Employee Portal
          </Badge>
          <span className="text-xs text-muted-foreground">• Payroll Self-Service</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Salary Statements & Payslips
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Download monthly PDF payslips, view earnings breakdowns, tax deductions, and payment receipts.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low space-y-4">
        <h3 className="text-base font-semibold text-foreground">Monthly Salary Statements</h3>
        <div className="space-y-3">
          {/* Matches Priya Sharma's ₹1,45,000/mo base in MOCK_EMPLOYEES. Deductions ≈ PF (12%) + professional tax + TDS. */}
          {[
            { period: 'August 2026', gross: 145000, deductions: 19850, net: 125150, status: 'PROCESSED' },
            { period: 'July 2026', gross: 145000, deductions: 19850, net: 125150, status: 'PAID' },
            { period: 'June 2026', gross: 145000, deductions: 19850, net: 125150, status: 'PAID' },
            { period: 'May 2026', gross: 141500, deductions: 19270, net: 122230, status: 'PAID' },
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-border bg-muted/20 gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">{item.period}</div>
                  <div className="text-xs text-muted-foreground">
                    Gross: {formatCurrency(item.gross)} • Tax/Deductions: {formatCurrency(item.deductions)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 justify-between sm:justify-end">
                <div className="text-right">
                  <div className="text-sm font-bold text-foreground">{formatCurrency(item.net)}</div>
                  <Badge variant={item.status === 'PAID' ? 'emerald' : 'blue'} className="text-[10px]">
                    {item.status}
                  </Badge>
                </div>
                <Button variant="outline" size="sm" className="gap-1 text-xs">
                  <Download className="h-3.5 w-3.5" /> PDF
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
