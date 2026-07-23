"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { BookOpen02Icon, GraduationCapIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { AuthState } from "@/lib/actions/auth";
import {
  FormInput,
  FormLabel,
  FormMessage,
  FormSubmitButton,
} from "@/components/forms/FormControls";
import { PasswordField } from "@/components/forms/PasswordField";
import { cn } from "@/lib/utils";

type AuthRole = "student" | "alumni";
type AuthMode = "login" | "signup";

interface AuthFormProps {
  role: AuthRole;
  mode: AuthMode;
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  children: React.ReactNode;
  submitLabel: string;
}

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
} as const;

export function AuthForm({ role, mode, action, children, submitLabel }: AuthFormProps) {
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
        <HugeiconsIcon icon={ArrowLeft01Icon} size={14} color="currentColor" strokeWidth={1.5} />
        Back
      </Link>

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
        <h1 className="pt-5 text-3xl font-extrabold text-foreground">{copy.title}</h1>
        <p className="pt-2 text-sm text-muted-foreground">{copy.subtitle}</p>
      </div>

      <div className="pt-8">
        <div className="flex border border-input">
          <Link
            href={loginHref}
            className={cn(
              "flex-1 py-2.5 text-center text-sm transition",
              isLogin
                ? "bg-primary text-primary-foreground font-semibold"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Log In
          </Link>
          <Link
            href={signupHref}
            className={cn(
              "flex-1 py-2.5 text-center text-sm transition",
              !isLogin
                ? "bg-primary text-primary-foreground font-semibold"
                : "bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Sign Up
          </Link>
        </div>
      </div>

      <form action={formAction} className="space-y-5 pt-8">
        {children}

        {state.error && <FormMessage type="error">{state.error}</FormMessage>}
        {state.success && <FormMessage type="success">{state.success}</FormMessage>}

        {isLogin && (
          <div className="flex justify-end pt-1">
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

export function FormField({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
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

export function SelectField({
  label,
  name,
  required = false,
  options,
  placeholder = "Select...",
}: {
  label: string;
  name: string;
  required?: boolean;
  placeholder?: string;
  options: { value: string | number; label: string }[];
}) {
  return (
    <div>
      <FormLabel htmlFor={name}>{label}</FormLabel>
      <div className="mt-1.5">
        <select
          id={name}
          name={name}
          required={required}
          defaultValue=""
          className="w-full appearance-none border border-input bg-card px-[17px] py-[13px] text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring/40"
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
