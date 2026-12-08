import { type InputHTMLAttributes, type ReactNode, useId } from "react";

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "size"> & {
  label: string;
  hint?: ReactNode;
  invalid?: boolean;
  valid?: boolean;
  suffix?: ReactNode;
};

export function TextField({ label, hint, invalid, valid, suffix, id, ...rest }: TextFieldProps) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div className="h-field" data-invalid={invalid ? "true" : undefined} data-valid={valid ? "true" : undefined}>
      <label className="h-field-label" htmlFor={fid}>
        {label}
      </label>
      <div className="h-field-box">
        <input {...rest} id={fid} className="h-field-input" aria-invalid={invalid || undefined} aria-describedby={hint ? `${fid}-hint` : undefined} />
        {suffix ? <span className="h-field-suffix">{suffix}</span> : null}
      </div>
      {hint ? (
        <div className="h-field-hint" id={`${fid}-hint`}>
          {hint}
        </div>
      ) : null}
    </div>
  );
}
