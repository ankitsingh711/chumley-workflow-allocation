import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <Card>
      <CardHeader>
        <Link className="mb-2 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground" href="/login">
          <ArrowLeft className="size-4" />
          Login
        </Link>
        <CardTitle>Forgot password</CardTitle>
        <CardDescription>Generate a reset link for a registered user account.</CardDescription>
      </CardHeader>
      <CardContent>
        <ForgotPasswordForm />
      </CardContent>
    </Card>
  );
}
