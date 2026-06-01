import { Activity, Building2, ClipboardCheck, DollarSign, Network, Users } from "lucide-react";
import { CrossSectorChart } from "@/components/dashboard/cross-sector-chart";
import { EmployeeActivity } from "@/components/dashboard/employee-activity";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { hasRole } from "@/lib/rbac";
import { requireSession } from "@/server/auth/permissions";
import { DashboardService } from "@/server/services/dashboard.service";

const dashboardService = new DashboardService();

export default async function DashboardPage() {
  const session = await requireSession();
  const canSeeCompany = hasRole(session.user.roles, ["SUPER_ADMIN", "HR_ADMIN", "SECTOR_MANAGER"]);

  if (!canSeeCompany && session.user.employeeId) {
    const employeeDashboard = await dashboardService.employee(session.user.employeeId);
    return (
      <>
        <PageHeader title="Employee Dashboard" description="Your timesheets, temporary assignments, cross-sector hours, and bonus earnings." />
        <EmployeeActivity {...employeeDashboard} />
      </>
    );
  }

  const dashboard = await dashboardService.admin();

  return (
    <>
      <PageHeader
        title={hasRole(session.user.roles, ["HR_ADMIN"]) ? "HR Dashboard" : "Admin Dashboard"}
        description="Company-wide workforce allocation, utilization, approval, and bonus cost indicators."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <StatCard label="Employees" value={dashboard.totalEmployees} icon={Users} />
        <StatCard label="Divisions" value={dashboard.totalDivisions} icon={Building2} tone="secondary" />
        <StatCard label="SGMs" value={dashboard.totalSgms} icon={Network} tone="secondary" />
        <StatCard label="Sectors" value={dashboard.totalSectors} icon={Activity} tone="secondary" />
        <StatCard label="Active Assignments" value={dashboard.activeAssignments} icon={ClipboardCheck} tone="warning" />
        <StatCard label="Monthly Bonus" value={formatCurrency(dashboard.monthlyBonusCost)} icon={DollarSign} tone="success" />
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-[1fr_360px]">
        <CrossSectorChart data={dashboard.crossSectorSummary} />
        <Card>
          <CardHeader>
            <CardTitle>Operational Queue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border p-4">
              <div className="text-sm text-muted-foreground">Pending approvals</div>
              <div className="mt-1 text-2xl font-semibold">{dashboard.pendingApprovals}</div>
            </div>
            <div className="rounded-md border p-4">
              <div className="text-sm text-muted-foreground">Cross-sector destinations</div>
              <div className="mt-1 text-2xl font-semibold">{dashboard.crossSectorSummary.length}</div>
            </div>
            <div className="rounded-md border p-4">
              <div className="text-sm text-muted-foreground">Bonus engine basis</div>
              <div className="mt-1 text-sm font-medium">Approved external-sector timesheets</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
