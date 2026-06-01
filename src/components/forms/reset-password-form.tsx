"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ShieldCheck } from "lucide-react";
import { resetPassword } from "@/server/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState = { ok: false, message: "" };

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, initialState);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <Input id="password" name="password" type="password" minLength={8} autoComplete="new-password" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm password</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" minLength={8} autoComplete="new-password" required />
      </div>
      <Button className="w-full" disabled={pending} type="submit">
        <ShieldCheck />
        {pending ? "Updating" : "Reset password"}
      </Button>
      {state.message ? (
        <div className="rounded-md border bg-muted p-3 text-sm">
          <p>{state.message}</p>
          {state.ok ? (
            <Link className="mt-2 block text-primary hover:underline" href="/login">
              Back to login
            </Link>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
