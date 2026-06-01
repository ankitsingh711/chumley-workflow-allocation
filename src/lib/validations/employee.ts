import { EmployeeStatus } from "@prisma/client";
import { z } from "zod";

export const employeeSchema = z.object({
  employeeCode: z.string().min(2),
  name: z.string().min(2),
  email: z.string().email(),
  mobile: z.string().optional(),
  designation: z.string().min(2),
  joiningDate: z.coerce.date(),
  status: z.nativeEnum(EmployeeStatus).default(EmployeeStatus.ACTIVE),
  baseSalary: z.coerce.number().nonnegative(),
  bonusEligible: z.coerce.boolean().default(true),
  primaryDivisionId: z.string().min(1),
  primarySgmId: z.string().min(1),
  primarySectorId: z.string().min(1)
});

export const employeeUpdateSchema = employeeSchema.partial().extend({
  id: z.string().min(1)
});
