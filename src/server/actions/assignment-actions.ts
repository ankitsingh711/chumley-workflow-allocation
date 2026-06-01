"use server";

import { revalidatePath } from "next/cache";
import { RoleCode } from "@prisma/client";
import { assignmentSchema } from "@/lib/validations/assignment";
import { prisma } from "@/lib/prisma";
import { AssignmentRepository } from "@/server/repositories/assignment.repository";
import { requireRole } from "@/server/auth/permissions";

const assignmentRepository = new AssignmentRepository();

export async function createAssignment(_: unknown, formData: FormData) {
  const session = await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);

  const parsed = assignmentSchema.safeParse({
    employeeId: formData.get("employeeId"),
    targetSectorId: formData.get("targetSectorId"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    reason: formData.get("reason"),
    notes: formData.get("notes") || undefined,
    status: formData.get("status") || "PLANNED"
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid assignment data." };
  }

  const employee = await prisma.employee.findUniqueOrThrow({ where: { id: parsed.data.employeeId } });

  await assignmentRepository.create({
    employeeId: employee.id,
    primarySectorId: employee.primarySectorId,
    targetSectorId: parsed.data.targetSectorId,
    startDate: parsed.data.startDate,
    endDate: parsed.data.endDate,
    status: parsed.data.status,
    assignedById: session.user.id,
    reason: parsed.data.reason,
    notes: parsed.data.notes
  });

  revalidatePath("/assignments");
  revalidatePath("/dashboard");
  return { ok: true, message: "Assignment created." };
}
