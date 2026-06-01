import { ApprovalAction } from "@prisma/client";
import { z } from "zod";

export const timesheetSchema = z
  .object({
    employeeId: z.string().min(1),
    workDate: z.coerce.date(),
    divisionWorkedId: z.string().min(1),
    sgmWorkedId: z.string().min(1),
    sectorWorkedId: z.string().min(1),
    checkIn: z.coerce.date(),
    checkOut: z.coerce.date(),
    notes: z.string().optional()
  })
  .refine((value) => value.checkOut > value.checkIn, {
    message: "Check-out must be after check-in.",
    path: ["checkOut"]
  });

export const approvalSchema = z.object({
  timesheetId: z.string().min(1),
  action: z.enum([ApprovalAction.APPROVED, ApprovalAction.REJECTED, ApprovalAction.CHANGES_REQUESTED]),
  comments: z.string().optional()
});
