import { useAuth } from '@/store/auth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, MapPin, Briefcase, Calendar, Building2, Edit3 } from 'lucide-react';

export default function MyProfile() {
  const { user } = useAuth();

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="emerald" className="px-2.5 py-0.5 text-xs font-semibold">
              Employee Portal
            </Badge>
            <span className="text-xs text-muted-foreground">• Personal Details</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Employee Profile
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your personal information, employment records, and contact preferences.
          </p>
        </div>

        <Button variant="outline" className="gap-2">
          <Edit3 className="h-4 w-4" /> Edit Profile Request
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-1 border-border shadow-elevation-low text-center p-6 space-y-4">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-primary to-blue-700 text-3xl font-bold text-primary-foreground shadow-elevation-medium">
            {user?.email?.slice(0, 2).toUpperCase() || 'JD'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">John Doe</h2>
            <p className="text-sm font-medium text-primary">Software Engineer</p>
            <p className="text-xs text-muted-foreground mt-0.5">{user?.companyName || 'Acme Corp'}</p>
          </div>
          <div className="pt-2 flex justify-center gap-2">
            <Badge variant="emerald" className="px-2.5 py-1 text-xs">Active Employee</Badge>
            <Badge variant="outline" className="px-2.5 py-1 text-xs">Full-Time</Badge>
          </div>
        </Card>

        {/* Detailed Info */}
        <Card className="md:col-span-2 border-border shadow-elevation-low">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Employment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Mail className="h-3.5 w-3.5 text-primary" /> Work Email
                </span>
                <p className="font-medium text-foreground">{user?.email}</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Briefcase className="h-3.5 w-3.5 text-primary" /> Employee Code
                </span>
                <p className="font-medium text-foreground">EMP-042</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Building2 className="h-3.5 w-3.5 text-primary" /> Department
                </span>
                <p className="font-medium text-foreground">Platform Engineering</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Calendar className="h-3.5 w-3.5 text-primary" /> Date of Joining
                </span>
                <p className="font-medium text-foreground">September 15, 2023 (3 yrs)</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <Phone className="h-3.5 w-3.5 text-primary" /> Phone Number
                </span>
                <p className="font-medium text-foreground">+1 (555) 234-5678</p>
              </div>

              <div className="space-y-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-primary" /> Work Location
                </span>
                <p className="font-medium text-foreground">San Francisco Headquarters (Hybrid)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
