import { cn } from "@/lib/utils";

/**
 * The building blocks every form in the portal is made of.
 *
 * They exist so inputs on the signup, login, and meeting-request forms all share
 * one set of styles — change the look here and it changes everywhere.
 */

/** Shared look for text inputs: bordered box, muted placeholder, green focus ring. */
export const formInputClassName =
  "w-full border border-input bg-card px-[17px] py-[13px] text-sm text-foreground placeholder:text-placeholder focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring/40";

/** Same as an input, minus the browser's native dropdown arrow. */
export const formSelectClassName = cn(formInputClassName, "appearance-none");

/** Small uppercase caption sitting above each field. */
export const formLabelClassName =
  "block text-xs font-medium uppercase tracking-[0.6px] text-muted-foreground";

/**
 * Caption for a field. Pass the input's id as `htmlFor` so clicking the label
 * focuses the input and screen readers announce the two together.
 */
export function FormLabel({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className={formLabelClassName}>
      {children}
    </label>
  );
}

/**
 * A styled text input. Uncontrolled on purpose — the surrounding <form> submits
 * straight to a server action, which reads values by `name`.
 */
export function FormInput({
  id,
  name,
  type = "text",
  required = false,
  placeholder,
  defaultValue,
  min,
}) {
  return (
    <input
      id={id}
      name={name}
      type={type}
      required={required}
      placeholder={placeholder}
      defaultValue={defaultValue}
      min={min}
      className={formInputClassName}
    />
  );
}

/**
 * A styled dropdown built from an `options` array of { value, label } pairs.
 *
 * The first entry is a blank placeholder, so a `required` select stays empty
 * until the user makes a real choice instead of silently defaulting to option one.
 */
export function FormSelect({
  id,
  name,
  required = false,
  defaultValue,
  options,
  placeholder = "Select...",
}) {
  return (
    <select
      id={id}
      name={name}
      required={required}
      defaultValue={defaultValue ?? ""}
      className={formSelectClassName}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

/**
 * Full-width submit button that disables itself and swaps to `pendingLabel`
 * while the server action is running, so nobody double-submits a form.
 */
export function FormSubmitButton({
  pending,
  label,
  pendingLabel = "Please wait...",
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="h-11 w-full bg-primary text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover disabled:opacity-50"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

/**
 * Inline banner for the result of a submit — red for errors, green for success.
 *
 * @param {object} props
 * @param {"error" | "success"} props.type
 */
export function FormMessage({ type, children }) {
  return (
    <div
      className={cn(
        "border px-4 py-3 text-sm",
        type === "error"
          ? "border-destructive/30 bg-destructive/10 text-destructive"
          : "border-success/30 bg-success/10 text-success",
      )}
    >
      {children}
    </div>
  );
}
