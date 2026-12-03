import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  variant?: "primary" | "secondary" | "weak" | "danger";
  size?: "sm" | "md" | "lg";
  block?: boolean;
  icon?: ReactNode;
  /** 처리 중. 글자 앞에 돌아가는 고리가 붙고 눌러도 반응하지 않아요 */
  loading?: boolean;
  /** 아이콘만 있는 정사각 버튼. aria-label 이 이름이 돼요 */
  iconOnly?: boolean;
};

/** 터치 높이 44px 이상. 색, 모서리, 높이는 모두 --button-* 토큰에서 온다. */
export function Button({ variant = "primary", size = "md", block, icon, loading, iconOnly, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button {...rest} type={type} className="h-btn" data-variant={variant} data-size={size} data-block={block ? "true" : undefined} data-icon-only={iconOnly ? "true" : undefined} data-loading={loading ? "true" : undefined} aria-busy={loading || undefined}>
      {loading ? <span className="h-btn-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}
