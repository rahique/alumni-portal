import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthForm, FormField } from "@/components/AuthForm";
import { signInAlumni } from "@/lib/actions/auth";

export default function AlumniLoginPage() {
  return (
    <AuthLayout role="alumni">
      <AuthForm role="alumni" mode="login" action={signInAlumni} submitLabel="Log In">
        <FormField
          label="Email Address"
          name="email"
          type="email"
          required
          placeholder="alumni@university.edu"
        />
        <FormField label="Password" name="password" type="password" required />
      </AuthForm>
    </AuthLayout>
  );
}
