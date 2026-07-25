import { HugeiconsIcon } from "@hugeicons/react";

/**
 * A Hugeicons icon with the landing page's house style already applied: brand
 * green, thin strokes, and hidden from screen readers since these are purely
 * decorative.
 *
 * Wrapping it saves repeating those four props at every call site.
 *
 * @param {object} props
 * @param {unknown} props.icon    An icon imported from @hugeicons/core-free-icons.
 * @param {number} props.size     Width and height in pixels.
 * @param {string} [props.color]  Overrides the default green.
 */
export function LandingIcon({ icon, size, className, color = "var(--success)" }) {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      // Duotone icons need both, otherwise the secondary layer stays default.
      color={color}
      primaryColor={color}
      strokeWidth={1.5}
      className={className}
      aria-hidden
    />
  );
}
