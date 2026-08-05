import { useQuery } from '@tanstack/react-query';
import { Users, Building2, CalendarDays, FileText, UserCheck, UserSearch } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import type { DashboardStats } from '@/lib/types';
import { titleCase } from '@/lib/format';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

function StatCard({
  title,
  value,
  icon: Icon,
  isLoading,
}: {
  title: string;
  value: number | undefined;
  icon: LucideIcon;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <div className="text-2xl font-bold">{value ?? 0}</div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => (await api.get<DashboardStats>('/dashboard/stats')).data,
  });

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {user ? titleCase(user.role) : ''}!
        </h1>
        <p className="text-muted-foreground">
          {isSuperAdmin
            ? 'Platform-wide overview across all companies.'
            : 'Here is an overview of your HRMS portal.'}
        </p>
      </div>

      {isError && (
        <p className="text-sm text-destructive">Failed to load dashboard statistics.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isSuperAdmin && (
          <StatCard
            title="Total Companies"
            value={data?.totalCompanies}
            icon={Building2}
            isLoading={isLoading}
          />
        )}

        <StatCard
          title="Total Employees"
          value={data?.totalEmployees}
          icon={Users}
          isLoading={isLoading}
        />

        {!isSuperAdmin && (
          <StatCard
            title="Present Today"
            value={data?.presentToday}
            icon={UserCheck}
            isLoading={isLoading}
          />
        )}

        <StatCard
          title="On Leave Today"
          value={data?.onLeaveToday}
          icon={FileText}
          isLoading={isLoading}
        />

        <StatCard
          title="Pending Requests"
          value={data?.pendingRequests}
          icon={CalendarDays}
          isLoading={isLoading}
        />

        {!isSuperAdmin && (
          <StatCard
            title="Open Positions"
            value={data?.openPositions}
            icon={UserSearch}
            isLoading={isLoading}
          />
        )}
      </div>
    </div>
  );
}
