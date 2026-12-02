import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  variant?: "primary" | "secondary" | "weak" | "danger";
  size?: "md" | "lg";
  block?: boolean;
  icon?: ReactNode;
};

/** 터치 높이 44px 이상. 색, 모서리, 높이는 모두 --button-* 토큰에서 온다. */
export function Button({ variant = "primary", size = "md", block, icon, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button {...rest} type={type} className="h-btn" data-variant={variant} data-size={size} data-block={block ? "true" : undefined}>
      {icon}
      {children}
    </button>
  );
}
