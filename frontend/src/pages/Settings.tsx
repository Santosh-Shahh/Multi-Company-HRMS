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
import { Bell, Lock, Palette, Shield, Building2, CreditCard } from 'lucide-react';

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
    <div className="max-w-4xl space-y-8">
      <div>
        <div className="mb-1 flex items-center gap-2">
          <Badge variant={badgeVariant} className="px-2.5 py-0.5 text-xs font-semibold">
            {badgeLabel}
          </Badge>
          <span className="text-xs text-muted-foreground">· Account &amp; preferences</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account, security, and notification preferences.
        </p>
      </div>

      <PillTabs options={sections} value={section} onChange={setSection} />

      {section === 'profile' && (
        <Card className="border-border shadow-elevation-low">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Profile information</CardTitle>
            <CardDescription>This is how you appear across the platform.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-blue-700 text-xl font-bold text-primary-foreground">
                {user?.email?.slice(0, 2).toUpperCase() ?? 'U'}
              </div>
              <div>
                <Button variant="outline" size="sm">Change photo</Button>
                <p className="mt-1.5 text-xs text-muted-foreground">JPG or PNG, up to 2MB.</p>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" value={user?.email ?? ''} disabled />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role">Role</Label>
                <Input id="role" value={user ? titleCase(user.role) : ''} disabled />
              </div>
              {user?.companyName && (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="company">Company</Label>
                  <Input id="company" value={user.companyName} disabled />
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Email and role are managed by your organization and can't be changed here.
            </p>
          </CardContent>
        </Card>
      )}

      {section === 'security' && (
        <Card className="border-border shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Lock className="h-4 w-4 text-primary" /> Security
            </CardTitle>
            <CardDescription>Keep your account secure with a strong password and two-factor authentication.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 divide-y divide-border">
            <Toggle label="Two-factor authentication" description="Require a verification code in addition to your password." />
            <Toggle label="Login alerts" description="Get notified when your account is accessed from a new device." defaultOn />
            <div className="pt-4">
              <Button variant="outline">Change password</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {section === 'notifications' && (
        <Card className="border-border shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Bell className="h-4 w-4 text-primary" /> Notifications
            </CardTitle>
            <CardDescription>Choose what you want to be notified about.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <Toggle label="Approval requests" description="Leave requests, payroll adjustments, and other items awaiting your review." defaultOn />
            <Toggle label="Weekly summary" description="A digest of workforce activity every Monday morning." defaultOn />
            <Toggle label="System alerts" description="Platform maintenance, security notices, and outages." defaultOn />
            <Toggle label="Product updates" description="New features and improvements to the platform." />
          </CardContent>
        </Card>
      )}

      {section === 'appearance' && (
        <Card className="border-border shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Palette className="h-4 w-4 text-primary" /> Appearance
            </CardTitle>
            <CardDescription>Your theme follows your system setting by default.</CardDescription>
          </CardHeader>
          <CardContent>
            <Toggle label="Compact density" description="Reduce spacing in tables and lists to fit more on screen." />
          </CardContent>
        </Card>
      )}

      {section === 'organization' && isCompanyAdmin && (
        <Card className="border-border shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Building2 className="h-4 w-4 text-primary" /> Organization
            </CardTitle>
            <CardDescription>Company-wide defaults for {user?.companyName ?? 'your company'}.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            <Toggle label="Require leave approval" description="Leave requests must be approved by HR before taking effect." defaultOn />
            <Toggle label="Auto-approve casual leave under 1 day" description="Skip the approval queue for short, low-impact requests." />
            <Toggle label="Public holiday calendar" description="Show company holidays to all employees automatically." defaultOn />
          </CardContent>
        </Card>
      )}

      {section === 'billing' && isSuperAdmin && (
        <Card className="border-border shadow-elevation-low">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <CreditCard className="h-4 w-4 text-primary" /> Platform billing
            </CardTitle>
            <CardDescription>Manage billing across all tenant companies.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-sm font-medium text-foreground">Enterprise plan</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Unlimited companies · Unlimited employees · Priority support</p>
            </div>
            <Button variant="outline">View billing history</Button>
          </CardContent>
        </Card>
      )}

      <Card className="border-destructive/30 bg-destructive/5 shadow-elevation-low">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-destructive">
            <Shield className="h-4 w-4" /> Sign out
          </CardTitle>
          <CardDescription>End your current session on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={logout}>Sign out</Button>
        </CardContent>
      </Card>
    </div>
  );
}
