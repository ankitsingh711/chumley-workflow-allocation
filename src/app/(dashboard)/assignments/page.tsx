import { RoleCode } from "@prisma/client";
import { AssignmentForm } from "@/components/forms/assignment-form";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AssignmentRepository } from "@/server/repositories/assignment.repository";
import { EmployeeRepository } from "@/server/repositories/employee.repository";
import { OrganizationRepository } from "@/server/repositories/organization.repository";
import { requireSession } from "@/server/auth/permissions";
import { hasRole } from "@/lib/rbac";

const assignments = new AssignmentRepository();
const employees = new EmployeeRepository();
const organization = new OrganizationRepository();

export default async function AssignmentsPage() {
  const session = await requireSession();
  const canManage = hasRole(session.user.roles, [RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  const [assignmentRows, employeeRows, sectors] = await Promise.all([
    assignments.list({ employeeId: canManage ? undefined : session.user.employeeId ?? undefined }),
    employees.active(),
    organization.sectors()
  ]);

  return (
    <>
      <PageHeader title="Work Assignments" description="Track temporary cross-sector assignments including duration, reason, and assigning manager." />
      <div className={canManage ? "grid gap-6 xl:grid-cols-[420px_1fr]" : "grid gap-6"}>
        {canManage ? (
          <Card>
            <CardHeader>
              <CardTitle>Create Assignment</CardTitle>
              <CardDescription>Use this for planned temporary allocation before timesheets arrive.</CardDescription>
            </CardHeader>
            <CardContent>
              <AssignmentForm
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
              />
            </CardContent>
          </Card>
        ) : null}
        <Card>
          <CardHeader>
            <CardTitle>Assignment Register</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Target Sector</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignmentRows.map((assignment) => (
                  <TableRow key={assignment.id}>
                    <TableCell>
                      <div className="font-medium">{assignment.employee.name}</div>
                      <div className="text-xs text-muted-foreground">{assignment.employee.employeeCode}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{assignment.targetSector.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {assignment.targetSector.sgm.division.name} / {assignment.targetSector.sgm.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      {assignment.startDate.toISOString().slice(0, 10)} to {assignment.endDate.toISOString().slice(0, 10)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={assignment.status === "ACTIVE" ? "success" : "outline"}>{assignment.status}</Badge>
                    </TableCell>
                    <TableCell>{assignment.assignedBy.name}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
