"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { createBonusRule } from "@/server/actions/bonus-actions";
import { ActionMessage } from "@/components/forms/action-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { ActionState } from "@/types/forms";

const initialState: ActionState = { ok: false, message: "" };

export function BonusRuleForm() {
  const [state, action, pending] = useActionState(createBonusRule, initialState);

  return (
    <form action={action} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="name">Rule Name</Label>
        <Input id="name" name="name" required placeholder="External hours 51+" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="metric">Metric</Label>
        <Select id="metric" name="metric" defaultValue="HOURS">
          <option value="HOURS">Hours</option>
          <option value="DAYS">Days</option>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="amount">Bonus Amount</Label>
        <Input id="amount" name="amount" type="number" min="0" step="0.01" required placeholder="500" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="minValue">Minimum</Label>
        <Input id="minValue" name="minValue" type="number" min="1" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="maxValue">Maximum</Label>
        <Input id="maxValue" name="maxValue" type="number" min="1" placeholder="Blank for no limit" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="effectiveFrom">Effective From</Label>
        <Input id="effectiveFrom" name="effectiveFrom" type="date" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="effectiveTo">Effective To</Label>
        <Input id="effectiveTo" name="effectiveTo" type="date" />
      </div>
      <label className="flex items-center gap-2 text-sm md:col-span-2">
        <input className="size-4 accent-primary" type="checkbox" name="isActive" defaultChecked />
        Active
      </label>
      <div className="md:col-span-2">
        <Button disabled={pending} type="submit">
          <Plus />
          {pending ? "Creating" : "Create rule"}
        </Button>
      </div>
      <div className="md:col-span-2">
        <ActionMessage state={state} />
      </div>
    </form>
  );
}
