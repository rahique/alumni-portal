import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthForm, FormField, SelectField } from "@/components/AuthForm";
import { signUpStudent } from "@/lib/actions/auth";
import { DEPARTMENTS, BATCH_YEARS } from "@/lib/constants";

/**
 * Student registration form.
 *
 * Department and batch year are dropdowns fed from the shared constants, so the
 * options here always match what the server will accept. Student ID is optional
 * — not every intake has one assigned by the time they sign up.
 */
export default function StudentSignupPage() {
  return (
    <AuthLayout role="student">
      <AuthForm
        role="student"
        mode="signup"
        action={signUpStudent}
        submitLabel="Create Account"
      >
        <FormField
          label="Full Name"
          name="full_name"
          required
          placeholder="Your full name"
        />
        <FormField
          label="Email Address"
          name="email"
          type="email"
          required
          placeholder="student@university.edu"
        />
        <FormField
          label="Student ID"
          name="student_id"
          placeholder="e.g. STU-2024-001"
        />
        <SelectField
          label="Department"
          name="department"
          required
          placeholder="Select department"
          options={DEPARTMENTS.map((department) => ({
            value: department,
            label: department,
          }))}
        />
        <SelectField
          label="Batch Year"
          name="batch_year"
          required
          placeholder="Select batch year"
          options={BATCH_YEARS.map((year) => ({
            value: year,
            label: String(year),
          }))}
        />
        <FormField label="Password" name="password" type="password" required />
        <FormField
          label="Confirm Password"
          name="confirm_password"
          type="password"
          required
        />
      </AuthForm>
    </AuthLayout>
  );
}
