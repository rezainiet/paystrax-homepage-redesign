"use client";

import { useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

type AuthInputProps = ComponentPropsWithoutRef<"input"> & {
  id: string;
  label: string;
  icon: ReactNode;
  labelAction?: ReactNode;
  inputAction?: ReactNode;
};

export function AuthInput({ id, label, icon, labelAction, inputAction, className, ...input }: AuthInputProps) {
  return (
    <div>
      <div className="pa-field-head">
        <label className="pa-label" htmlFor={id}>{label}</label>
        {labelAction}
      </div>
      <div className="pa-input-wrap">
        <span className="pa-input-icon" aria-hidden="true">{icon}</span>
        <input {...input} id={id} className={className ? `pa-input ${className}` : "pa-input"} />
        {inputAction}
      </div>
    </div>
  );
}

export function AuthPassword({ creating = false, ...props }: Omit<AuthInputProps, "icon" | "type" | "inputAction"> & { creating?: boolean }) {
  const [visible, setVisible] = useState(false);

  return (
    <AuthInput
      {...props}
      type={visible ? "text" : "password"}
      name="password"
      icon={<Lock size={16} />}
      className="pa-input-pw"
      required
      minLength={creating ? 14 : undefined}
      maxLength={256}
      autoComplete={creating ? "new-password" : "current-password"}
      placeholder={creating ? "At least 14 characters" : "Your password"}
      inputAction={
        <button type="button" className="pa-pw-toggle" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
        </button>
      }
    />
  );
}
