import { NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { employeeSchema } from "@/lib/validations/employee";
import { EmployeeRepository } from "@/server/repositories/employee.repository";
import { requireApiRole } from "@/server/auth/permissions";

const employees = new EmployeeRepository();

export async function GET(request: Request) {
  const guard = await requireApiRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN, RoleCode.SECTOR_MANAGER]);
  if (!guard.ok) return NextResponse.json({ message: guard.message }, { status: guard.status });

  const url = new URL(request.url);
  const data = await employees.list({
    query: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    take: Number(url.searchParams.get("take") ?? 25),
    skip: Number(url.searchParams.get("skip") ?? 0)
  });

  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const guard = await requireApiRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN]);
  if (!guard.ok) return NextResponse.json({ message: guard.message }, { status: guard.status });

  const parsed = employeeSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message }, { status: 400 });

  const employee = await employees.create(parsed.data);
  return NextResponse.json(employee, { status: 201 });
}
