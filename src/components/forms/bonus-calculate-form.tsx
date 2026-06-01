"use client";

import { useActionState } from "react";
import { Calculator } from "lucide-react";
import { calculateBonus } from "@/server/actions/bonus-actions";
import { ActionMessage } from "@/components/forms/action-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionState } from "@/types/forms";

const initialState: ActionState = { ok: false, message: "" };

export function BonusCalculateForm() {
  const [state, action, pending] = useActionState(calculateBonus, initialState);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="month">Month</Label>
        <Input id="month" name="month" type="month" required />
      </div>
      <Button disabled={pending} type="submit">
        <Calculator />
        {pending ? "Calculating" : "Calculate bonuses"}
      </Button>
      <ActionMessage state={state} />
    </form>
  );
}
