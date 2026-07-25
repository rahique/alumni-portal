import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthForm, FormField } from "@/components/AuthForm";
import { signInStudent } from "@/lib/actions/auth";

/**
 * Student login. AuthForm does all the work — this page just declares the two
 * fields and which server action to submit them to.
 */
export default function StudentLoginPage() {
  return (
    <AuthLayout role="student">
      <AuthForm
        role="student"
        mode="login"
        action={signInStudent}
        submitLabel="Log In"
      >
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
