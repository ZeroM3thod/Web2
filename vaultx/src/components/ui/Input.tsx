"use client";
import { cn } from "@/lib/utils";
import { forwardRef, type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, prefix, suffix, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-[5px]">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[0.65rem] tracking-[0.12em] uppercase text-[var(--text-sec)]"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-stretch">
          {prefix && (
            <div className="flex items-center px-3 bg-[var(--parchment)] border border-r-0 border-[var(--border)] rounded-l-[var(--radius)] text-[0.8rem] text-[var(--text-sec)] whitespace-nowrap flex-shrink-0">
              {prefix}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full px-[13px] py-[10px] bg-[var(--cream)] border border-[var(--border)] font-sans text-[0.84rem] text-[var(--ink)] outline-none transition-all duration-200",
              "focus:border-[var(--gold)] focus:shadow-[0_0_0_3px_rgba(184,147,90,0.08)]",
              "placeholder:text-[#bbb4ac]",
              "disabled:bg-[var(--parchment)] disabled:text-[var(--text-sec)] disabled:cursor-default",
              error && "border-[var(--error)] focus:shadow-[0_0_0_3px_rgba(155,58,58,0.07)]",
              prefix && "rounded-l-none",
              suffix && "rounded-r-none",
              !prefix && !suffix && "rounded-[var(--radius)]",
              prefix && !suffix && "rounded-r-[var(--radius)]",
              !prefix && suffix && "rounded-l-[var(--radius)]",
              className
            )}
            {...props}
          />
          {suffix && (
            <div className="flex items-center px-3 bg-[var(--parchment)] border border-l-0 border-[var(--border)] rounded-r-[var(--radius)] text-[0.72rem] tracking-[0.08em] uppercase text-[var(--text-sec)] whitespace-nowrap flex-shrink-0">
              {suffix}
            </div>
          )}
        </div>
        {error && <p className="text-[0.67rem] text-[var(--error)] mt-[2px]">{error}</p>}
        {hint && !error && <p className="text-[0.67rem] text-[var(--text-sec)] mt-[2px]">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
export { Input };

// Textarea variant
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-[5px]">
        {label && (
          <label htmlFor={inputId} className="text-[0.65rem] tracking-[0.12em] uppercase text-[var(--text-sec)]">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "w-full px-[13px] py-[10px] bg-[var(--cream)] border border-[var(--border)] rounded-[var(--radius)] font-sans text-[0.84rem] text-[var(--ink)] outline-none transition-all duration-200 resize-vertical min-h-[100px]",
            "focus:border-[var(--gold)] focus:shadow-[0_0_0_3px_rgba(184,147,90,0.08)]",
            "placeholder:text-[#bbb4ac]",
            error && "border-[var(--error)]",
            className
          )}
          {...props}
        />
        {error && <p className="text-[0.67rem] text-[var(--error)]">{error}</p>}
        {hint && !error && <p className="text-[0.67rem] text-[var(--text-sec)]">{hint}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

// Select variant
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-[5px]">
        {label && (
          <label htmlFor={inputId} className="text-[0.65rem] tracking-[0.12em] uppercase text-[var(--text-sec)]">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            "w-full px-[13px] py-[10px] bg-[var(--cream)] border border-[var(--border)] rounded-[var(--radius)] font-sans text-[0.84rem] text-[var(--ink)] outline-none transition-all duration-200 cursor-pointer appearance-none",
            "focus:border-[var(--gold)] focus:shadow-[0_0_0_3px_rgba(184,147,90,0.08)]",
            "bg-[image:url(\"data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolyline points='6 9 12 15 18 9' stroke='%236b6459' stroke-width='1.8' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")] bg-no-repeat bg-[right_10px_center] bg-[length:16px] pr-9",
            error && "border-[var(--error)]",
            className
          )}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        {error && <p className="text-[0.67rem] text-[var(--error)]">{error}</p>}
      </div>
    );
  }
);
Select.displayName = "Select";