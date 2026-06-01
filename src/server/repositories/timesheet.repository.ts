import { ApprovalAction, Prisma, TimesheetStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class TimesheetRepository {
  async list(params?: { employeeId?: string; status?: TimesheetStatus; take?: number }) {
    return prisma.timesheet.findMany({
      where: {
        employeeId: params?.employeeId,
        status: params?.status
      },
      take: params?.take ?? 50,
      orderBy: { workDate: "desc" },
      include: {
        employee: true,
        divisionWorked: true,
        sgmWorked: true,
        sectorWorked: true
      }
    });
  }

  async pendingApprovals() {
    return prisma.timesheet.findMany({
      where: { status: TimesheetStatus.SUBMITTED },
      orderBy: { workDate: "asc" },
      include: {
        employee: { include: { primarySector: true } },
        sectorWorked: { include: { sgm: { include: { division: true } } } }
      }
    });
  }

  async create(data: Prisma.TimesheetUncheckedCreateInput) {
    return prisma.timesheet.create({ data });
  }

  async updateStatus(input: {
    timesheetId: string;
    status: TimesheetStatus;
    actorId: string;
    action: ApprovalAction;
    comments?: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const timesheet = await tx.timesheet.update({
        where: { id: input.timesheetId },
        data: { status: input.status },
        include: { employee: true }
      });

      await tx.approval.create({
        data: {
          timesheetId: input.timesheetId,
          employeeId: timesheet.employeeId,
          actorId: input.actorId,
          action: input.action,
          comments: input.comments
        }
      });

      return timesheet;
    });
  }
}
