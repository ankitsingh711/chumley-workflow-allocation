import { ApprovalAction, TimesheetStatus } from "@prisma/client";
import { timesheetSchema, approvalSchema } from "@/lib/validations/timesheet";
import { TimesheetRepository } from "@/server/repositories/timesheet.repository";

export class TimesheetService {
  constructor(private readonly timesheets = new TimesheetRepository()) {}

  async submit(input: unknown, submitImmediately = false) {
    const parsed = timesheetSchema.parse(input);
    const totalHours = (parsed.checkOut.getTime() - parsed.checkIn.getTime()) / 36e5;

    return this.timesheets.create({
      employeeId: parsed.employeeId,
      workDate: parsed.workDate,
      divisionWorkedId: parsed.divisionWorkedId,
      sgmWorkedId: parsed.sgmWorkedId,
      sectorWorkedId: parsed.sectorWorkedId,
      checkIn: parsed.checkIn,
      checkOut: parsed.checkOut,
      totalHours,
      notes: parsed.notes,
      status: submitImmediately ? TimesheetStatus.SUBMITTED : TimesheetStatus.DRAFT
    });
  }

  async approve(input: unknown, actorId: string) {
    const parsed = approvalSchema.parse(input);
    const statusByAction = {
      [ApprovalAction.APPROVED]: TimesheetStatus.APPROVED,
      [ApprovalAction.REJECTED]: TimesheetStatus.REJECTED,
      [ApprovalAction.CHANGES_REQUESTED]: TimesheetStatus.CHANGES_REQUESTED
    };

    return this.timesheets.updateStatus({
      timesheetId: parsed.timesheetId,
      actorId,
      action: parsed.action,
      status: statusByAction[parsed.action],
      comments: parsed.comments
    });
  }
}
