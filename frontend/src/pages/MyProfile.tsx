import { useAuth } from '@/store/auth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProgressRing } from '@/components/ProgressRing';
import { AreaTrendChart } from '@/components/charts/AreaTrendChart';
import { PremiumBarChart } from '@/components/charts/PremiumBarChart';
import {
  Edit3, FileText, Globe, Share2, Mail
} from 'lucide-react';

const PERFORMANCE_HISTORY = [
  { label: 'Jan', value: 82 },
  { label: 'Feb', value: 84 },
  { label: 'Mar', value: 83 },
  { label: 'Apr', value: 85 },
  { label: 'May', value: 84.5 },
  { label: 'Jun', value: 86 },
  { label: 'Jul', value: 86.75 },
];

const WEEKLY_HOURS = [
  { label: 'M', value: 8.5 },
  { label: 'T', value: 9.0 },
  { label: 'W', value: 8.0 },
  { label: 'T', value: 8.8 },
  { label: 'F', value: 8.0 },
];

export default function MyProfile() {
  const { user } = useAuth();
  const email = user?.email ?? 'priya.sharma@swiftdesk.io';
  const name = email.split('@')[0]?.split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ') ?? 'Priya Sharma';

  return (
    <div className="space-y-6 animate-fade-in-up">

      {/* Header Breadcrumb Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
              Employee Portal
            </Badge>
            <span className="text-xs text-muted-foreground">• Employee Details Page</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Employee Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Detailed view of your employment profile, compensation structure, performance history, and personal documents.
          </p>
        </div>

        <Button variant="outline" className="gap-2 self-start sm:self-auto border-border shadow-elevation-low">
          <Edit3 className="h-4 w-4" /> Request Info Update
        </Button>
      </div>

      {/* Main Grid — Layout matches TeamHub Employee Details screenshot */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

        {/* Left Column: Personal Info Card (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Main Photo Card */}
          <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low text-center flex flex-col items-center">
            <div className="relative mb-4">
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-600 text-3xl font-bold text-white shadow-elevation-medium border-4 border-background">
                {name.split(' ').map(n => n[0]).join('')}
              </div>
              <span className="absolute bottom-1 right-1 h-5 w-5 rounded-full bg-emerald-500 border-2 border-background" />
            </div>

            <h2 className="text-xl font-bold text-foreground">{name}</h2>
            <p className="text-xs font-semibold text-primary mt-0.5">Senior Software Engineer</p>
            <p className="text-xs text-muted-foreground mt-0.5">{user?.companyName ?? 'SwiftDesk Inc.'} · Engineering</p>

            <div className="mt-3 flex items-center justify-center gap-2">
              <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 text-[10px] px-2 py-0.5">
                EMP-4821
              </Badge>
              <Badge variant="outline" className="text-[10px] px-2 py-0.5">
                Active Full-Time
              </Badge>
            </div>

            <div className="mt-4 flex items-center justify-center gap-3 pt-4 border-t border-border w-full">
              <button aria-label="Visit website" className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-primary transition-colors">
                <Globe className="h-4 w-4" />
              </button>
              <button aria-label="Send email" className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-primary transition-colors">
                <Mail className="h-4 w-4" />
              </button>
              <button aria-label="Share profile" className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-primary transition-colors">
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </Card>

          {/* Personal Info Grid */}
          <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-foreground border-b border-border pb-3">Personal &amp; Contact Info</h3>

            <div className="space-y-3">
              <div>
                <span className="text-muted-foreground font-medium">Work Email</span>
                <p className="font-semibold text-foreground mt-0.5">{email}</p>
              </div>
              <div>
                <span className="text-muted-foreground font-medium">Phone Number</span>
                <p className="font-semibold text-foreground mt-0.5">+91 (987) 654-3210</p>
              </div>
              <div>
                <span className="text-muted-foreground font-medium">Gender / DOB</span>
                <p className="font-semibold text-foreground mt-0.5">Female · 28 March 1995</p>
              </div>
              <div>
                <span className="text-muted-foreground font-medium">Employment Type / Work Model</span>
                <p className="font-semibold text-foreground mt-0.5">Full-Time · Hybrid (3 days office)</p>
              </div>
              <div>
                <span className="text-muted-foreground font-medium">Date of Joining</span>
                <p className="font-semibold text-foreground mt-0.5">14 February 2022 (4 yrs 6 mos)</p>
              </div>
              <div>
                <span className="text-muted-foreground font-medium">Office Location</span>
                <p className="font-semibold text-foreground mt-0.5">San Francisco HQ, Building B, Floor 4</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Performance, Leave Rings, Charts, Payroll (8 cols) */}
        <div className="lg:col-span-8 space-y-6">

          {/* Leave Rings Row (4 Rings as seen in TeamHub Screenshot 5) */}
          <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
            <h3 className="text-sm font-semibold text-foreground mb-4">Leave Entitlement Rings</h3>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-center">
              <div className="flex flex-col items-center">
                <ProgressRing value={70} size={76} strokeWidth={7} color="hsl(158 64% 38%)" label="14/20" sublabel="Days" />
                <span className="text-xs font-semibold text-foreground mt-2">All Leaves</span>
              </div>
              <div className="flex flex-col items-center">
                <ProgressRing value={66.7} size={76} strokeWidth={7} color="hsl(213 72% 52%)" label="10/15" sublabel="Days" />
                <span className="text-xs font-semibold text-foreground mt-2">Annual Leave</span>
              </div>
              <div className="flex flex-col items-center">
                <ProgressRing value={33.3} size={76} strokeWidth={7} color="hsl(17 82% 56%)" label="8/24" sublabel="Days" />
                <span className="text-xs font-semibold text-foreground mt-2">Casual Leave</span>
              </div>
              <div className="flex flex-col items-center">
                <ProgressRing value={75} size={76} strokeWidth={7} color="hsl(249 48% 58%)" label="3/4" sublabel="Days" />
                <span className="text-xs font-semibold text-foreground mt-2">Sick Leave</span>
              </div>
            </div>
          </Card>

          {/* Performance & Hours Logged Side-by-Side */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Performance Overview */}
            <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Performance Rating</h3>
                  <p className="text-2xl font-bold text-foreground mt-1 tabular-nums">86.75%</p>
                  <p className="text-[11px] font-semibold text-emerald-600">+2.08% increased vs last year</p>
                </div>
                <Badge variant="outline" className="text-[10px]">Last Year</Badge>
              </div>
              <AreaTrendChart
                data={PERFORMANCE_HISTORY}
                seriesColor="hsl(158 64% 38%)"
                formatValue={(v) => `${v}%`}
                height={130}
              />
            </Card>

            {/* Hours Logged */}
            <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Hours Logged</h3>
                  <p className="text-2xl font-bold text-foreground mt-1 tabular-nums">34h 30m</p>
                  <p className="text-[11px] text-muted-foreground">Target: 40h / week</p>
                </div>
                <Badge variant="outline" className="text-[10px]">This Week</Badge>
              </div>
              <PremiumBarChart
                data={WEEKLY_HOURS}
                seriesColor="hsl(213 72% 52%)"
                formatValue={(v) => `${v}h`}
                height={130}
              />
            </Card>
          </div>

          {/* Documents & Payroll Summary Row */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {/* Documents */}
            <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
              <h3 className="text-sm font-semibold text-foreground mb-3">Stored Documents</h3>
              <div className="space-y-2.5">
                {[
                  { title: 'Performance Evaluation.pdf', size: '1.24 MB' },
                  { title: 'Contract Agreement.pdf', size: '895 KB' },
                  { title: 'Curriculum Vitae.pdf', size: '1.27 MB' },
                  { title: 'Portfolio.pdf', size: '3.68 MB' },
                ].map((doc) => (
                  <div key={doc.title} className="flex items-center justify-between p-2.5 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-xs font-semibold text-foreground truncate">{doc.title}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">{doc.size}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Payroll Summary Breakdown */}
            <Card className="rounded-2xl border border-border bg-card p-6 shadow-elevation-low">
              <h3 className="text-sm font-semibold text-foreground mb-3">Monthly Compensation Breakdown</h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-border">
                  <span className="text-muted-foreground">Base Gross Salary</span>
                  <span className="font-semibold text-foreground">₹1,45,000</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-border">
                  <span className="text-muted-foreground">House Rent Allowance (HRA)</span>
                  <span className="font-semibold text-foreground">₹35,000</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-border">
                  <span className="text-muted-foreground">Special Allowance</span>
                  <span className="font-semibold text-foreground">₹15,000</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-border">
                  <span className="text-muted-foreground">Health Insurance Benefit</span>
                  <span className="font-semibold text-emerald-600">+₹5,000</span>
                </div>
                <div className="flex items-center justify-between py-2 pt-3 font-bold text-sm text-foreground">
                  <span>Total Monthly Value</span>
                  <span className="text-emerald-600">₹2,00,000</span>
                </div>
              </div>
            </Card>
          </div>

        </div>

      </div>

    </div>
  );
}
