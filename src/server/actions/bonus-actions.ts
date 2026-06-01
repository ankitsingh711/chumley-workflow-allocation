"use server";

import { revalidatePath } from "next/cache";
import { RoleCode } from "@prisma/client";
import { bonusRuleSchema, calculateBonusSchema } from "@/lib/validations/bonus";
import { BonusRepository } from "@/server/repositories/bonus.repository";
import { BonusEngineService } from "@/server/services/bonus-engine.service";
import { requireRole } from "@/server/auth/permissions";

const bonusRepository = new BonusRepository();
const bonusEngine = new BonusEngineService();

export async function createBonusRule(_: unknown, formData: FormData) {
  await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN]);

  const parsed = bonusRuleSchema.safeParse({
    name: formData.get("name"),
    metric: formData.get("metric"),
    minValue: formData.get("minValue"),
    maxValue: formData.get("maxValue") || null,
    amount: formData.get("amount"),
    effectiveFrom: formData.get("effectiveFrom"),
    effectiveTo: formData.get("effectiveTo") || null,
    isActive: formData.get("isActive") === "on"
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid bonus rule." };
  }

  await bonusRepository.createRule({
    name: parsed.data.name,
    metric: parsed.data.metric,
    minValue: parsed.data.minValue,
    maxValue: parsed.data.maxValue,
    amount: parsed.data.amount,
    effectiveFrom: parsed.data.effectiveFrom,
    effectiveTo: parsed.data.effectiveTo,
    isActive: parsed.data.isActive
  });

  revalidatePath("/bonus/rules");
  return { ok: true, message: "Bonus rule created." };
}

export async function calculateBonus(_: unknown, formData: FormData) {
  const session = await requireRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN]);
  const parsed = calculateBonusSchema.safeParse({ month: formData.get("month") });

  if (!parsed.success) {
    return { ok: false, message: "Select a valid month." };
  }

  const results = await bonusEngine.calculateMonth(parsed.data.month, session.user.id);
  revalidatePath("/bonus/calculations");
  revalidatePath("/dashboard");
  return { ok: true, message: `Calculated ${results.length} bonus record(s).` };
}
