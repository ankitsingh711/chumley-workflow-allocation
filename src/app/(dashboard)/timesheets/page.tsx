import { RoleCode } from "@prisma/client";
import { TimesheetForm } from "@/components/forms/timesheet-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TimesheetTable, type TimesheetRow } from "@/components/tables/timesheet-table";
import { hasRole } from "@/lib/rbac";
import { EmployeeRepository } from "@/server/repositories/employee.repository";
import { OrganizationRepository } from "@/server/repositories/organization.repository";
import { TimesheetRepository } from "@/server/repositories/timesheet.repository";
import { requireSession } from "@/server/auth/permissions";

const employees = new EmployeeRepository();
const organization = new OrganizationRepository();
const timesheets = new TimesheetRepository();

export default async function TimesheetsPage() {
  const session = await requireSession();
  const canSelectEmployee = hasRole(session.user.roles, [RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  const [employeeRows, sectors, timesheetRows] = await Promise.all([
    employees.active(),
    organization.sectors(),
    timesheets.list({ employeeId: canSelectEmployee ? undefined : session.user.employeeId ?? undefined, take: 200 })
  ]);

  const rows: TimesheetRow[] = timesheetRows.map((timesheet) => ({
    id: timesheet.id,
    workDate: timesheet.workDate.toISOString().slice(0, 10),
    employee: timesheet.employee.name,
    employeeCode: timesheet.employee.employeeCode,
    division: timesheet.divisionWorked.name,
    sgm: timesheet.sgmWorked.name,
    sector: timesheet.sectorWorked.name,
    hours: Number(timesheet.totalHours),
    status: timesheet.status,
    isCrossSector: timesheet.employee.primarySectorId !== timesheet.sectorWorkedId
  }));

  return (
    <>
      <PageHeader title="Timesheets" description="Submit daily work logs and review hours, days, status, and cross-sector utilization." />
      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Submit Work Log</CardTitle>
            <CardDescription>Hours are calculated automatically from check-in and check-out.</CardDescription>
          </CardHeader>
          <CardContent>
            <TimesheetForm
              employees={employeeRows.map((employee) => ({
                id: employee.id,
                name: employee.name,
                employeeCode: employee.employeeCode,
                primarySectorId: employee.primarySectorId
              }))}
              sectors={sectors.map((sector) => ({
                id: sector.id,
                name: sector.name,
                sgmId: sector.sgmId,
                sgmName: sector.sgm.name,
                divisionId: sector.sgm.divisionId,
                divisionName: sector.sgm.division.name
              }))}
              currentEmployeeId={session.user.employeeId}
              canSelectEmployee={canSelectEmployee}
            />
          </CardContent>
        </Card>
        <TimesheetTable data={rows} />
      </div>
    </>
  );
}
