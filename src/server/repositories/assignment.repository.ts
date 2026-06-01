import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class AssignmentRepository {
  async list(params?: { take?: number; employeeId?: string }) {
    return prisma.assignment.findMany({
      where: { employeeId: params?.employeeId },
      take: params?.take ?? 50,
      orderBy: { startDate: "desc" },
      include: {
        employee: true,
        primarySector: true,
        targetSector: { include: { sgm: { include: { division: true } } } },
        assignedBy: true
      }
    });
  }

  async activeCount() {
    return prisma.assignment.count({ where: { status: "ACTIVE" } });
  }

  async create(data: Prisma.AssignmentUncheckedCreateInput) {
    return prisma.assignment.create({ data });
  }
}
