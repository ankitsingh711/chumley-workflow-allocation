import { NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { TimesheetService } from "@/server/services/timesheet.service";
import { requireApiRole } from "@/server/auth/permissions";

const service = new TimesheetService();

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await requireApiRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  if (!guard.ok) return NextResponse.json({ message: guard.message }, { status: guard.status });

  const { id } = await params;
  const body = await request.json();
  const result = await service.approve({ ...body, timesheetId: id }, guard.session.user.id);
  return NextResponse.json(result);
}
