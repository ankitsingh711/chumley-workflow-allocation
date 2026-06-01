import { AssignmentStatus } from "@prisma/client";
import { z } from "zod";

export const assignmentSchema = z
  .object({
    employeeId: z.string().min(1),
    targetSectorId: z.string().min(1),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    reason: z.string().min(3),
    notes: z.string().optional(),
    status: z.nativeEnum(AssignmentStatus).default(AssignmentStatus.PLANNED)
  })
  .refine((value) => value.endDate >= value.startDate, {
    message: "End date must be on or after start date.",
    path: ["endDate"]
  });
