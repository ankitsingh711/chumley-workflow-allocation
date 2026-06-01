import { ApprovalAction, RoleCode } from "@prisma/client";
import { approveTimesheetForm } from "@/server/actions/timesheet-actions";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TimesheetRepository } from "@/server/repositories/timesheet.repository";
import { requireRole } from "@/server/auth/permissions";

const timesheets = new TimesheetRepository();

export default async function ApprovalsPage() {
  await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  const pending = await timesheets.pendingApprovals();

  return (
    <>
      <PageHeader title="Approvals" description="Approve, reject, or request changes for submitted employee timesheets." />
      <Card>
        <CardHeader>
          <CardTitle>Pending Timesheets</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Worked Sector</TableHead>
                <TableHead>Hours</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Decision</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pending.map((timesheet) => (
                <TableRow key={timesheet.id}>
                  <TableCell>
                    <div className="font-medium">{timesheet.employee.name}</div>
                    <div className="text-xs text-muted-foreground">{timesheet.employee.employeeCode}</div>
                  </TableCell>
                  <TableCell>{timesheet.workDate.toISOString().slice(0, 10)}</TableCell>
                  <TableCell>
                    <div className="font-medium">{timesheet.sectorWorked.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Primary: {timesheet.employee.primarySector.name}
                    </div>
                  </TableCell>
                  <TableCell>{Number(timesheet.totalHours).toFixed(1)}h</TableCell>
                  <TableCell>
                    <Badge variant="warning">{timesheet.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <form action={approveTimesheetForm} className="grid min-w-72 gap-2">
                      <input type="hidden" name="timesheetId" value={timesheet.id} />
                      <Textarea name="comments" placeholder="Approval notes" className="min-h-16" />
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" name="action" value={ApprovalAction.APPROVED}>
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" name="action" value={ApprovalAction.CHANGES_REQUESTED}>
                          Request Changes
                        </Button>
                        <Button size="sm" variant="destructive" name="action" value={ApprovalAction.REJECTED}>
                          Reject
                        </Button>
                      </div>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
