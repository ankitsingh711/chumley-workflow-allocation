"use server";

import { revalidatePath } from "next/cache";
import { RoleCode } from "@prisma/client";
import { employeeSchema } from "@/lib/validations/employee";
import { EmployeeRepository } from "@/server/repositories/employee.repository";
import { requireRole } from "@/server/auth/permissions";

const employeeRepository = new EmployeeRepository();

export async function createEmployee(_: unknown, formData: FormData) {
  await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN]);

  const parsed = employeeSchema.safeParse({
    employeeCode: formData.get("employeeCode"),
    name: formData.get("name"),
    email: formData.get("email"),
    mobile: formData.get("mobile") || undefined,
    designation: formData.get("designation"),
    joiningDate: formData.get("joiningDate"),
    status: formData.get("status") || "ACTIVE",
    baseSalary: formData.get("baseSalary"),
    bonusEligible: formData.get("bonusEligible") === "on",
    primaryDivisionId: formData.get("primaryDivisionId"),
    primarySgmId: formData.get("primarySgmId"),
    primarySectorId: formData.get("primarySectorId")
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid employee data." };
  }

  await employeeRepository.create({
    ...parsed.data,
    baseSalary: parsed.data.baseSalary
  });
  revalidatePath("/employees");
  revalidatePath("/dashboard");

  return { ok: true, message: "Employee created." };
}
