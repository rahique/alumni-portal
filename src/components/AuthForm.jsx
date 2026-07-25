"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  ArrowLeft01Icon,
  BookOpen02Icon,
  GraduationCapIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  FormInput,
  FormLabel,
  FormMessage,
  FormSelect,
  FormSubmitButton,
} from "@/components/forms/FormControls";
import { PasswordField } from "@/components/forms/PasswordField";
import { cn } from "@/lib/utils";

// Headline and icon for each role, so one component can serve all four
// auth pages (student/alumni × login/signup).
const ROLE_COPY = {
  student: {
    title: "Student Access",
    subtitle: "Sign in or create your student account.",
    icon: BookOpen02Icon,
  },
  alumni: {
    title: "Alumni Access",
    subtitle: "Sign in or create your alumni account.",
    icon: GraduationCapIcon,
  },
};

/**
 * The shell shared by all four auth pages: heading, log-in/sign-up switcher,
 * the form itself, and the result banner.
 *
 * Each page supplies its own fields as `children`, and its own server action.
 * `useActionState` wires the two together — it submits to the action, hands back
 * whatever the action returned as `state`, and reports `pending` while in flight.
 *
 * @param {object} props
 * @param {"student" | "alumni"} props.role   Which account type this page is for.
 * @param {"login" | "signup"} props.mode     Which tab is currently active.
 * @param {Function} props.action             Server action to submit to.
 * @param {string} props.submitLabel          Text on the submit button.
 */
export function AuthForm({ role, mode, action, children, submitLabel }) {
  const [state, formAction, pending] = useActionState(action, {});

  const copy = ROLE_COPY[role];
  const loginHref = `/${role}/login`;
  const signupHref = `/${role}/signup`;
  const isLogin = mode === "login";

  return (
    <div className="mx-auto w-full max-w-md">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <HugeiconsIcon
          icon={ArrowLeft01Icon}
          size={14}
          color="currentColor"
          strokeWidth={1.5}
        />
        Back
      </Link>

      {/* Heading */}
      <div className="pt-8">
        <div className="opacity-70">
          <HugeiconsIcon
            icon={copy.icon}
            size={64}
            color="var(--success)"
            primaryColor="var(--success)"
            strokeWidth={1.5}
          />
        </div>
        <h1 className="pt-5 text-3xl font-extrabold text-foreground">
          {copy.title}
        </h1>
        <p className="pt-2 text-sm text-muted-foreground">{copy.subtitle}</p>
      </div>

      {/* Log In / Sign Up switcher. These are links rather than tabs, because
          each mode is its own route within the same role. */}
      <div className="pt-8">
        <div className="flex border border-input">
          <Link href={loginHref} className={authTabClassName(isLogin)}>
            Log In
          </Link>
          <Link href={signupHref} className={authTabClassName(!isLogin)}>
            Sign Up
          </Link>
        </div>
      </div>

      <form action={formAction} className="space-y-5 pt-8">
        {children}

        {state.error && <FormMessage type="error">{state.error}</FormMessage>}
        {state.success && (
          <FormMessage type="success">{state.success}</FormMessage>
        )}

        {isLogin && (
          <div className="flex justify-end pt-1">
            {/* Placeholder — password reset isn't wired up yet. */}
            <button
              type="button"
              className="text-xs font-medium text-success transition hover:opacity-80"
            >
              Forgot password?
            </button>
          </div>
        )}

        <FormSubmitButton pending={pending} label={submitLabel} />

        <p className="text-center text-sm text-muted-foreground">
          {isLogin ? "No account? " : "Already have an account? "}
          <Link
            href={isLogin ? signupHref : loginHref}
            className="font-semibold text-success hover:opacity-80"
          >
            {isLogin ? "Sign up" : "Log in"}
          </Link>
        </p>
      </form>
    </div>
  );
}

/** Styles one half of the switcher: filled green when active, plain when not. */
function authTabClassName(isActive) {
  return cn(
    "flex-1 py-2.5 text-center text-sm transition",
    isActive
      ? "bg-primary text-primary-foreground font-semibold"
      : "bg-card text-muted-foreground hover:text-foreground",
  );
}

/**
 * A labelled text field for the auth forms.
 *
 * Passing type="password" quietly upgrades it to a PasswordField (with the
 * show/hide eye), so the pages can declare every field the same way.
 */
export function FormField({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
}) {
  if (type === "password") {
    return (
      <PasswordField
        id={name}
        name={name}
        label={label}
        placeholder={placeholder}
        required={required}
      />
    );
  }

  return (
    <div>
      <FormLabel htmlFor={name}>{label}</FormLabel>
      <div className="mt-1.5">
        <FormInput
          id={name}
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

/**
 * A labelled dropdown for the auth forms — used for department and batch year.
 *
 * @param {object} props
 * @param {{ value: string | number, label: string }[]} props.options
 */
export function SelectField({
  label,
  name,
  required = false,
  options,
  placeholder = "Select...",
}) {
  return (
    <div>
      <FormLabel htmlFor={name}>{label}</FormLabel>
      <div className="mt-1.5">
        <FormSelect
          id={name}
          name={name}
          required={required}
          options={options}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}
