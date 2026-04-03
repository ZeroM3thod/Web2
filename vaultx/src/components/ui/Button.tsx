"use client";
import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "dark" | "outline" | "ghost" | "gold" | "sage" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "dark", size = "md", loading, disabled, children, ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center gap-2 font-sans tracking-widest uppercase transition-all duration-250 cursor-pointer relative overflow-hidden border rounded-[var(--radius)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    const sizes = {
      sm: "px-3 py-[5px] text-[0.65rem]",
      md: "px-6 py-[11px] text-[0.75rem]",
      lg: "px-8 py-[14px] text-[0.82rem]",
    };

    const variants = {
      dark: "bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)] hover:border-[var(--gold)] after:content-[''] after:absolute after:inset-0 after:bg-[var(--gold)] after:scale-x-0 after:origin-left after:transition-transform after:duration-300 hover:after:scale-x-100 after:-z-0 [&>*]:relative [&>*]:z-10",
      outline: "bg-transparent text-[var(--ink)] border-[rgba(28,28,28,0.22)] hover:border-[var(--gold)] hover:text-[var(--gold)]",
      ghost: "bg-transparent text-[var(--charcoal)] border-[var(--border)] hover:border-[var(--gold)] hover:text-[var(--gold)]",
      gold: "bg-[var(--gold)] text-[var(--cream)] border-[var(--gold)] hover:bg-[var(--gold-dark)] hover:border-[var(--gold-dark)]",
      sage: "bg-[rgba(74,103,65,0.08)] text-[var(--sage)] border-[rgba(74,103,65,0.2)] hover:bg-[rgba(74,103,65,0.18)] hover:border-[rgba(74,103,65,0.35)]",
      danger: "bg-[rgba(155,58,58,0.07)] text-[#9b3a3a] border-[rgba(155,58,58,0.18)] hover:bg-[rgba(155,58,58,0.15)] hover:border-[rgba(155,58,58,0.35)]",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, sizes[size], variants[variant], className)}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-3.5 w-3.5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        <span>{children}</span>
      </button>
    );
  }
);
Button.displayName = "Button";
export { Button };