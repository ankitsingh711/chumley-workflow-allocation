"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { requestPasswordReset } from "@/server/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = { ok: false, message: "", resetUrl: "" };

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initialState);

  return (
    <form action={action} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
      </div>
      <Button className="w-full" disabled={pending} type="submit">
        <KeyRound />
        {pending ? "Generating" : "Send reset link"}
      </Button>
      {state.message ? (
        <div className="rounded-md border bg-muted p-3 text-sm">
          <p>{state.message}</p>
          {state.resetUrl ? (
            <a className="mt-2 block text-primary hover:underline" href={state.resetUrl}>
              Open reset link
            </a>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
