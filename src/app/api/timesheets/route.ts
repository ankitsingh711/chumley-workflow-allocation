import { NextResponse } from "next/server";
import { RoleCode, TimesheetStatus } from "@prisma/client";
import { TimesheetRepository } from "@/server/repositories/timesheet.repository";
import { TimesheetService } from "@/server/services/timesheet.service";
import { auth } from "@/auth";
import { hasRole } from "@/server/auth/permissions";

const timesheets = new TimesheetRepository();
const service = new TimesheetService();

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Authentication required." }, { status: 401 });

  const url = new URL(request.url);
  const employeeId = url.searchParams.get("employeeId") ?? undefined;
  const canViewAll = hasRole(session.user.roles, [RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  const scopedEmployeeId = canViewAll ? employeeId : session.user.employeeId ?? undefined;

  return NextResponse.json(
    await timesheets.list({
      employeeId: scopedEmployeeId,
      status: (url.searchParams.get("status") as TimesheetStatus | null) ?? undefined
    })
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ message: "Authentication required." }, { status: 401 });

  const body = await request.json();
  const isPrivileged = hasRole(session.user.roles, [RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  if (!isPrivileged && session.user.employeeId !== body.employeeId) {
    return NextResponse.json({ message: "You can only submit your own timesheets." }, { status: 403 });
  }

  const timesheet = await service.submit(body, true);
  return NextResponse.json(timesheet, { status: 201 });
}
