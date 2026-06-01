import { NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { assignmentSchema } from "@/lib/validations/assignment";
import { AssignmentRepository } from "@/server/repositories/assignment.repository";
import { requireApiRole } from "@/server/auth/permissions";

const assignments = new AssignmentRepository();

export async function GET() {
  const guard = await requireApiRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  if (!guard.ok) return NextResponse.json({ message: guard.message }, { status: guard.status });
  return NextResponse.json(await assignments.list());
}

export async function POST(request: Request) {
  const guard = await requireApiRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  if (!guard.ok) return NextResponse.json({ message: guard.message }, { status: guard.status });

  const parsed = assignmentSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message }, { status: 400 });

  const employee = await prisma.employee.findUniqueOrThrow({ where: { id: parsed.data.employeeId } });
  const assignment = await assignments.create({
    employeeId: employee.id,
    primarySectorId: employee.primarySectorId,
    targetSectorId: parsed.data.targetSectorId,
    startDate: parsed.data.startDate,
    endDate: parsed.data.endDate,
    status: parsed.data.status,
    assignedById: guard.session.user.id,
    reason: parsed.data.reason,
    notes: parsed.data.notes
  });

  return NextResponse.json(assignment, { status: 201 });
}
