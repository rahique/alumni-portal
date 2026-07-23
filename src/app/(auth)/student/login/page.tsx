import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthForm, FormField } from "@/components/AuthForm";
import { signInStudent } from "@/lib/actions/auth";

export default function StudentLoginPage() {
  return (
    <AuthLayout role="student">
      <AuthForm role="student" mode="login" action={signInStudent} submitLabel="Log In">
        <FormField
          label="Email Address"
          name="email"
          type="email"
          required
          placeholder="student@university.edu"
        />
        <FormField label="Password" name="password" type="password" required />
      </AuthForm>
    </AuthLayout>
  );
}
