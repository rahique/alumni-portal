import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

type LandingIconProps = {
  icon: IconSvgElement;
  size: number;
  className?: string;
  color?: string;
};

export function LandingIcon({
  icon,
  size,
  className,
  color = "var(--success)",
}: LandingIconProps) {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      color={color}
      primaryColor={color}
      strokeWidth={1.5}
      className={className}
      aria-hidden
    />
  );
}
