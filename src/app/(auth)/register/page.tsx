import { Suspense } from "react";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata = {
  title: "Register",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="text-sm text-muted-foreground">Loading…</div>}>
      <RegisterForm />
    </Suspense>
  );
}
