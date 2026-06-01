import { BonusMetric } from "@prisma/client";
import { z } from "zod";

export const bonusRuleSchema = z
  .object({
    name: z.string().min(3),
    metric: z.nativeEnum(BonusMetric),
    minValue: z.coerce.number().int().positive(),
    maxValue: z.coerce.number().int().positive().optional().nullable(),
    amount: z.coerce.number().nonnegative(),
    effectiveFrom: z.coerce.date(),
    effectiveTo: z.coerce.date().optional().nullable(),
    isActive: z.coerce.boolean().default(true)
  })
  .refine((value) => !value.maxValue || value.maxValue >= value.minValue, {
    message: "Maximum must be greater than minimum.",
    path: ["maxValue"]
  });

export const calculateBonusSchema = z.object({
  month: z.coerce.date()
});
