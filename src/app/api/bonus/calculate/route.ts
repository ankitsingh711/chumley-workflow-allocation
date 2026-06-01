import { NextResponse } from "next/server";
import { RoleCode } from "@prisma/client";
import { calculateBonusSchema } from "@/lib/validations/bonus";
import { BonusEngineService } from "@/server/services/bonus-engine.service";
import { requireApiRole } from "@/server/auth/permissions";

const bonusEngine = new BonusEngineService();

export async function POST(request: Request) {
  const guard = await requireApiRole([RoleCode.SUPER_ADMIN, RoleCode.HR_ADMIN]);
  if (!guard.ok) return NextResponse.json({ message: guard.message }, { status: guard.status });

  const parsed = calculateBonusSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ message: "Invalid month." }, { status: 400 });

  const result = await bonusEngine.calculateMonth(parsed.data.month, guard.session.user.id);
  return NextResponse.json({ count: result.length, items: result });
}
