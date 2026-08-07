import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, Wallet, FileText, CheckCircle2, Building2 } from 'lucide-react';
import { formatCurrency } from '@/lib/format';

export default function MyPayslips() {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
              Employee Portal
            </Badge>
            <span className="text-xs text-muted-foreground">• Salary Statements</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Payslips &amp; Tax Documents
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View monthly salary structure, tax deductions (PF/TDS), and download official PDF payslips.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Base Monthly Salary</p>
          <p className="text-2xl font-bold text-foreground mt-1 tabular-nums">₹1,45,000</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Fixed gross base</p>
        </Card>
        <Card className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Annual CTC Package</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">₹24,00,000</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Includes benefits &amp; bonus</p>
        </Card>
        <Card className="rounded-2xl border border-border bg-card p-5 shadow-elevation-low">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Tax Regime Selected</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">New Regime</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">FY 2026-27 Declaration</p>
        </Card>
      </div>

      <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low space-y-4">
        <h3 className="text-base font-semibold text-foreground">Monthly Salary Statements</h3>
        <div className="space-y-3">
          {[
            { period: 'August 2026', gross: 145000, deductions: 19850, net: 125150, status: 'PROCESSED' },
            { period: 'July 2026', gross: 145000, deductions: 19850, net: 125150, status: 'PAID' },
            { period: 'June 2026', gross: 145000, deductions: 19850, net: 125150, status: 'PAID' },
            { period: 'May 2026', gross: 141500, deductions: 19270, net: 122230, status: 'PAID' },
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">{item.period}</div>
                  <div className="text-xs text-muted-foreground">
                    Gross: {formatCurrency(item.gross)} • Tax/PF Deductions: {formatCurrency(item.deductions)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 justify-between sm:justify-end">
                <div className="text-right">
                  <div className="text-sm font-bold text-foreground tabular-nums">{formatCurrency(item.net)}</div>
                  <Badge variant={item.status === 'PAID' ? 'emerald' : 'blue'} className="text-[10px] px-1.5">
                    {item.status}
                  </Badge>
                </div>
                <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold border-border">
                  <Download className="h-3.5 w-3.5" /> Payslip PDF
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
