import { useState } from 'react';
import { useAuth } from '@/store/auth';
import { titleCase } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { PillTabs } from '@/components/ui/pill-tabs';
import { Bell, Lock, Palette, Shield, Building2, CreditCard, User } from 'lucide-react';

type SettingsSection = 'profile' | 'security' | 'notifications' | 'appearance' | 'organization' | 'billing';

function Toggle({ label, description, defaultOn = false }: { label: string; description: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => setOn((v) => !v)}
        className={cn(
          'relative h-6 w-11 shrink-0 rounded-full transition-colors',
          on ? 'bg-primary' : 'bg-muted'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-elevation-low transition-transform',
            on ? 'translate-x-[22px]' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const { user, logout } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isCompanyAdmin = user?.role === 'COMPANY_ADMIN' || user?.role === 'HR';

  const sections: { value: SettingsSection; label: string }[] = [
    { value: 'profile', label: 'Profile' },
    { value: 'security', label: 'Security' },
    { value: 'notifications', label: 'Notifications' },
    { value: 'appearance', label: 'Appearance' },
    ...(isCompanyAdmin ? [{ value: 'organization' as const, label: 'Organization' }] : []),
    ...(isSuperAdmin ? [{ value: 'billing' as const, label: 'Platform Billing' }] : []),
  ];

  const [section, setSection] = useState<SettingsSection>('profile');

  const badgeVariant = isSuperAdmin ? 'purple' : isCompanyAdmin ? 'blue' : 'emerald';
  const badgeLabel = isSuperAdmin ? 'Super Admin' : isCompanyAdmin ? 'Company Admin' : 'Employee';

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in-up">
      <div>
        <div className="mb-1 flex items-center gap-2">
          <Badge variant={badgeVariant} className="px-2.5 py-0.5 text-xs font-semibold">
            {badgeLabel}
          </Badge>
          <span className="text-xs text-muted-foreground">• Account &amp; Preferences</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">System Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your personal profile settings, security policies, notification delivery, and workspace preferences.
        </p>
      </div>

      <PillTabs options={sections} value={section} onChange={setSection} />

      {section === 'profile' && (
        <Card className="rounded-2xl border border-border bg-card shadow-elevation-low">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <User className="h-4 w-4 text-primary" /> Profile Information
            </CardTitle>
            <CardDescription>Your account credentials and organizational details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-teal-600 text-xl font-bold text-white shadow-elevation-medium">
                {user?.email?.slice(0, 2).toUpperCase() ?? 'U'}
              </div>
              <div>
                <Button variant="outline" size="sm">Change Avatar Photo</Button>
                <p className="mt-1.5 text-xs text-muted-foreground">JPG or PNG, up to 2MB.</p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="email">Work Email</Label>
                <Input id="email" value={user?.email ?? ''} disabled />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role">Role Permission</Label>
                <Input id="role" value={user ? titleCase(user.role) : ''} disabled />
              </div>
              {user?.companyName && (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="company">Company Workspace</Label>
                  <Input id="company" value={user.companyName} disabled />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {section === 'security' && (
        <Card className="rounded-2xl border border-border bg-card shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Lock className="h-4 w-4 text-primary" /> Security &amp; Authentication
            </CardTitle>
            <CardDescription>Multi-factor security controls and password rules.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 divide-y divide-border">
            <Toggle label="Two-Factor Authentication (2FA)" description="Require TOTP authenticator code on every sign-in." defaultOn />
            <Toggle label="Login Alerts" description="Send email notifications when an unrecognized device accesses your account." defaultOn />
            <div className="pt-4">
              <Button variant="outline">Update Account Password</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {section === 'notifications' && (
        <Card className="rounded-2xl border border-border bg-card shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Bell className="h-4 w-4 text-primary" /> Notification Delivery
            </CardTitle>
            <CardDescription>Manage instant alert channels and digests.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <Toggle label="Approval Requests" description="Instant notifications for leave and payroll approvals." defaultOn />
            <Toggle label="Weekly Digest" description="Summary email of team activity delivered every Monday." defaultOn />
            <Toggle label="System Maintenance" description="Platform updates and security announcements." defaultOn />
          </CardContent>
        </Card>
      )}

      {section === 'appearance' && (
        <Card className="rounded-2xl border border-border bg-card shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Palette className="h-4 w-4 text-primary" /> Visual &amp; Layout Density
            </CardTitle>
            <CardDescription>Customize table spacing and design preferences.</CardDescription>
          </CardHeader>
          <CardContent>
            <Toggle label="Compact Table Mode" description="Increase information density across directory and payroll tables." />
          </CardContent>
        </Card>
      )}

      {section === 'organization' && isCompanyAdmin && (
        <Card className="rounded-2xl border border-border bg-card shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <Building2 className="h-4 w-4 text-primary" /> Workspace Policies
            </CardTitle>
            <CardDescription>Organization-wide defaults for {user?.companyName ?? 'your company'}.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <Toggle label="Require HR Approval for Leaves" description="All leave applications must pass HR review before approval." defaultOn />
            <Toggle label="Automated Attendance Clocking" description="Auto clock out employees after 9 hours of shift time." />
          </CardContent>
        </Card>
      )}

      {section === 'billing' && isSuperAdmin && (
        <Card className="rounded-2xl border border-border bg-card shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <CreditCard className="h-4 w-4 text-primary" /> Platform Billing
            </CardTitle>
            <CardDescription>Manage SaaS subscriptions across tenant companies.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-sm font-bold text-foreground">Enterprise Multi-Tenant Plan</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Unlimited tenants · Priority 24/7 SLA Support · Dedicated database</p>
            </div>
            <Button variant="outline">Manage Billing Subscriptions</Button>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl border border-destructive/30 bg-destructive/5 shadow-elevation-low">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-bold text-destructive">
            <Shield className="h-4 w-4" /> End Session
          </CardTitle>
          <CardDescription>Sign out of your active account session on this browser.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={logout}>Sign Out</Button>
        </CardContent>
      </Card>
    </div>
  );
}
