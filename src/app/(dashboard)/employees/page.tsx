import { RoleCode } from "@prisma/client";
import { EmployeeForm } from "@/components/forms/employee-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmployeeTable, type EmployeeRow } from "@/components/tables/employee-table";
import { EmployeeRepository } from "@/server/repositories/employee.repository";
import { OrganizationRepository } from "@/server/repositories/organization.repository";
import { requireRole } from "@/server/auth/permissions";
import { hasRole } from "@/lib/rbac";

const employeeRepository = new EmployeeRepository();
const organizationRepository = new OrganizationRepository();

export default async function EmployeesPage() {
  const session = await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  const canCreate = hasRole(session.user.roles, [RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN]);
  const [employees, sectors] = await Promise.all([employeeRepository.list({ take: 200 }), organizationRepository.sectors()]);

  const rows: EmployeeRow[] = employees.items.map((employee) => ({
    employeeCode: employee.employeeCode,
    name: employee.name,
    email: employee.email,
    designation: employee.designation,
    status: employee.status,
    primaryDivision: employee.primaryDivision.name,
    primarySgm: employee.primarySgm.name,
    primarySector: employee.primarySector.name,
    baseSalary: Number(employee.baseSalary),
    bonusEligible: employee.bonusEligible
  }));

  const sectorOptions = sectors.map((sector) => ({
    id: sector.id,
    name: sector.name,
    sgmId: sector.sgmId,
    sgmName: sector.sgm.name,
    divisionId: sector.sgm.divisionId,
    divisionName: sector.sgm.division.name
  }));

  return (
    <>
      <PageHeader title="Employees" description="Manage employee profiles, salary information, status, and primary organization assignment." />
      <div className={canCreate ? "grid gap-6 xl:grid-cols-[420px_1fr]" : "grid gap-6"}>
        {canCreate ? (
          <Card>
            <CardHeader>
              <CardTitle>Add Employee</CardTitle>
              <CardDescription>Primary assignment drives cross-sector bonus calculations.</CardDescription>
            </CardHeader>
            <CardContent>
              <EmployeeForm sectors={sectorOptions} />
            </CardContent>
          </Card>
        ) : null}
        <EmployeeTable data={rows} />
      </div>
    </>
  );
}
