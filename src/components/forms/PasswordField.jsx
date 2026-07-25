"use client";

import { useState } from "react";
import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { FormLabel, formInputClassName } from "@/components/forms/FormControls";

/**
 * A password input with an eye button that reveals what you typed.
 *
 * Handy on signup, where a typo in a masked field is easy to make and annoying
 * to find. Toggling just flips the input's type, so the value is never copied
 * anywhere or held in React state.
 */
export function PasswordField({
  id,
  name,
  label = "Password",
  placeholder = "Enter your password",
  required = true,
}) {
  // Callers often pass only one of id/name (they're usually the same thing).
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
          // Extra right padding keeps the text clear of the eye button.
          className={`${formInputClassName} pr-11`}
        />

        <button
          type="button"
          onClick={() => setVisible((isVisible) => !isVisible)}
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
