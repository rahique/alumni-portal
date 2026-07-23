import { cn } from "@/lib/utils";

export const formInputClassName =
  "w-full border border-input bg-card px-[17px] py-[13px] text-sm text-foreground placeholder:text-placeholder focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring/40";

export const formSelectClassName = cn(formInputClassName, "appearance-none");

export const formLabelClassName =
  "block text-xs font-medium uppercase tracking-[0.6px] text-muted-foreground";

export function FormLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <label htmlFor={htmlFor} className={formLabelClassName}>
      {children}
    </label>
  );
}

export function FormInput({
  id,
  name,
  type = "text",
  required = false,
  placeholder,
  defaultValue,
  min,
}: {
  id: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string | number;
  min?: string;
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

export function FormSelect({
  id,
  name,
  required = false,
  defaultValue,
  options,
  placeholder = "Select...",
}: {
  id: string;
  name: string;
  required?: boolean;
  defaultValue?: string | number;
  placeholder?: string;
  options: { value: string | number; label: string }[];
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
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

export function FormSubmitButton({
  pending,
  label,
  pendingLabel = "Please wait...",
}: {
  pending: boolean;
  label: string;
  pendingLabel?: string;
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

export function FormMessage({ type, children }: { type: "error" | "success"; children: React.ReactNode }) {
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
