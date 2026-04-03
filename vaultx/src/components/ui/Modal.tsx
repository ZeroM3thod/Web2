"use client";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
  slideUp?: boolean;
}

export function Modal({ open, onClose, children, maxWidth = "max-w-[500px]", slideUp = true }: ModalProps) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    const handle = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handle);
    return () => document.removeEventListener("keydown", handle);
  }, [onClose]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[800] flex items-end justify-center sm:items-center sm:p-5 transition-opacity duration-300",
        "bg-[rgba(28,28,28,0.45)] backdrop-blur-[6px]",
        open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      )}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={cn(
          "bg-[var(--surface)] border border-[var(--border)] rounded-[16px_16px_0_0] sm:rounded-[12px] w-full max-h-[90vh] overflow-y-auto transition-transform duration-350",
          maxWidth,
          slideUp
            ? open
              ? "translate-y-0 sm:scale-100 sm:translate-y-0"
              : "translate-y-full sm:scale-[0.97] sm:translate-y-[14px]"
            : ""
        )}
      >
        {children}
      </div>
    </div>
  );
}

interface ModalHeaderProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
}
export function ModalHeader({ title, subtitle, onClose }: ModalHeaderProps) {
  return (
    <div className="sticky top-0 bg-[var(--surface)] z-10 flex items-center justify-between px-5 py-[18px] border-b border-[var(--border)]">
      <div>
        <div className="font-serif text-[1.15rem] font-normal text-[var(--ink)]">{title}</div>
        {subtitle && <div className="text-[0.67rem] text-[var(--text-sec)] mt-[2px]">{subtitle}</div>}
      </div>
      <button
        onClick={onClose}
        className="w-[30px] h-[30px] rounded-full flex items-center justify-center border border-[var(--border)] text-[var(--text-sec)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-all duration-200"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>
    </div>
  );
}

export function ModalBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-5 py-5", className)}>{children}</div>;
}

export function ModalFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-end gap-2.5 px-5 py-3 border-t border-[var(--border)] flex-wrap", className)}>
      {children}
    </div>
  );
}

// Confirmation note boxes
export function NoteBox({ variant, children }: { variant: "info" | "warn" | "ok"; children: React.ReactNode }) {
  const styles = {
    info: "bg-[rgba(184,147,90,0.05)] border-[rgba(184,147,90,0.2)] text-[var(--text-sec)]",
    warn: "bg-[rgba(155,58,58,0.05)] border-[rgba(155,58,58,0.2)] text-[#9b3a3a]",
    ok:   "bg-[rgba(74,103,65,0.05)] border-[rgba(74,103,65,0.18)] text-[var(--sage)]",
  };
  return (
    <div className={cn("border rounded-[8px] px-[14px] py-3 text-[0.73rem] leading-[1.75] font-light mb-4", styles[variant])}>
      {children}
    </div>
  );
}