"use client";

import Link from "next/link";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { loginSchema } from "@/lib/validations/auth";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [isSubmitting, setSubmitting] = useState(false);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "admin@workforce.local", password: "Password123!" }
  });

  async function onSubmit(values: LoginValues) {
    setSubmitting(true);
    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false
    });
    setSubmitting(false);

    if (result?.error) {
      toast({ title: "Login failed", description: "Check your email and password.", variant: "destructive" });
      return;
    }

    const callbackUrl = params.get("callbackUrl");
    const destination = callbackUrl?.startsWith("/") ? callbackUrl : "/dashboard";
    router.push(destination as Route);
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
        {form.formState.errors.email ? <p className="text-sm text-destructive">{form.formState.errors.email.message}</p> : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" autoComplete="current-password" {...form.register("password")} />
        {form.formState.errors.password ? <p className="text-sm text-destructive">{form.formState.errors.password.message}</p> : null}
      </div>
      <Button className="w-full" type="submit" disabled={isSubmitting}>
        <LogIn />
        {isSubmitting ? "Signing in" : "Sign in"}
      </Button>
      <div className="flex items-center justify-between text-sm">
        <Link className="text-primary hover:underline" href="/forgot-password">
          Forgot password
        </Link>
        <span className="text-muted-foreground">Demo: Password123!</span>
      </div>
    </form>
  );
}
