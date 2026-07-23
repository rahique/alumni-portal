"use client";

import { useState } from "react";
import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { FormLabel, formInputClassName } from "@/components/forms/FormControls";

export function PasswordField({
  id,
  name,
  label = "Password",
  placeholder = "Enter your password",
  required = true,
}: {
  id?: string;
  name?: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
}) {
  const fieldId = id ?? name ?? "password";
  const fieldName = name ?? "password";
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <FormLabel htmlFor={fieldId}>{label}</FormLabel>
      <div className="relative mt-1.5">
        <input
          id={fieldId}
          name={fieldName}
          type={visible ? "text" : "password"}
          required={required}
          placeholder={placeholder}
          className={`${formInputClassName} pr-11`}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
        >
          <HugeiconsIcon
            icon={visible ? ViewOffIcon : ViewIcon}
            size={16}
            color="currentColor"
            strokeWidth={1.5}
          />
        </button>
      </div>
    </div>
  );
}
