"use server";

import { revalidatePath } from "next/cache";
import { ApprovalAction, RoleCode } from "@prisma/client";
import { TimesheetService } from "@/server/services/timesheet.service";
import { requireSession, requireRole, hasRole } from "@/server/auth/permissions";

const timesheetService = new TimesheetService();

export async function submitTimesheet(_: unknown, formData: FormData) {
  const session = await requireSession();
  const employeeId = String(formData.get("employeeId") ?? "");
  const isPrivileged = hasRole(session.user.roles, [RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);

  if (!isPrivileged && session.user.employeeId !== employeeId) {
    return { ok: false, message: "You can only submit your own timesheets." };
  }

  const result = await timesheetService.submit(
    {
      employeeId,
      workDate: formData.get("workDate"),
      divisionWorkedId: formData.get("divisionWorkedId"),
      sgmWorkedId: formData.get("sgmWorkedId"),
      sectorWorkedId: formData.get("sectorWorkedId"),
      checkIn: formData.get("checkIn"),
      checkOut: formData.get("checkOut"),
      notes: formData.get("notes") || undefined
    },
    true
  );

  revalidatePath("/timesheets");
  revalidatePath("/approvals");
  revalidatePath("/dashboard");
  return { ok: true, message: `Timesheet submitted for ${result.workDate.toISOString().slice(0, 10)}.` };
}

export async function approveTimesheet(_: unknown, formData: FormData) {
  const session = await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  const action = String(formData.get("action") ?? ApprovalAction.APPROVED) as ApprovalAction;

  await timesheetService.approve(
    {
      timesheetId: formData.get("timesheetId"),
      action,
      comments: formData.get("comments") || undefined
    },
    session.user.id
  );

  revalidatePath("/approvals");
  revalidatePath("/timesheets");
  revalidatePath("/dashboard");
  return { ok: true, message: "Timesheet status updated." };
}

export async function approveTimesheetForm(formData: FormData) {
  await approveTimesheet(null, formData);
}
