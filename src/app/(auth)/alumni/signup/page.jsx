import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthForm, FormField, SelectField } from "@/components/AuthForm";
import { signUpAlumni } from "@/lib/actions/auth";
import { DEPARTMENTS, BATCH_YEARS } from "@/lib/constants";

/**
 * Alumni registration form.
 *
 * Mirrors the student form, swapping student ID for the job details students
 * will see on their profile card. Role and company go in one box — the signup
 * action splits "Engineer at Google" into two columns for us.
 */
export default function AlumniSignupPage() {
  return (
    <AuthLayout role="alumni">
      <AuthForm
        role="alumni"
        mode="signup"
        action={signUpAlumni}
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
          placeholder="alumni@university.edu"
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
          label="Graduation Year"
          name="batch_year"
          required
          placeholder="Select graduation year"
          options={BATCH_YEARS.map((year) => ({
            value: year,
            label: String(year),
          }))}
        />
        <FormField
          label="Current Role / Company"
          name="role_company"
          placeholder="e.g. Software Engineer at Google"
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
