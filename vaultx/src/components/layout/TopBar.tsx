"use client";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/app";

interface TopBarProps {
  profile?: Profile | null;
  onMenuToggle?: () => void;
  backHref?: string;
  backLabel?: string;
  title?: string;
  right?: React.ReactNode;
  variant?: "user" | "admin";
}

function HamburgerIcon() {
  return (
    <svg width="19" height="14" viewBox="0 0 19 14" fill="none">
      <rect y="0" width="19" height="1.5" rx="1" fill="var(--ink)" />
      <rect y="6" width="19" height="1.5" rx="1" fill="var(--ink)" />
      <rect y="12" width="19" height="1.5" rx="1" fill="var(--ink)" />
    </svg>
  );
}

export function TopBar({ profile, onMenuToggle, backHref, backLabel = "Back", title, right, variant = "user" }: TopBarProps) {
  const sidebarW = variant === "admin" ? "lg:ml-[240px]" : "lg:ml-[220px]";
  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <header
      className={cn(
        "sticky top-0 z-[300] flex items-center gap-3.5 h-[62px] px-6",
        "bg-[rgba(246,241,233,0.94)] backdrop-blur-[20px] border-b border-[var(--border)]",
        "flex-shrink-0",
        sidebarW
      )}
    >
      {/* Hamburger (mobile) */}
      {onMenuToggle && (
        <button
          onClick={onMenuToggle}
          className="flex flex-col gap-1 cursor-pointer p-1 flex-shrink-0 lg:hidden"
          aria-label="Toggle menu"
        >
          <HamburgerIcon />
        </button>
      )}

      {/* Back pill */}
      {backHref && (
        <Link
          href={backHref}
          className="flex items-center gap-1.5 bg-[rgba(184,147,90,0.08)] border border-[var(--border)] rounded-full px-[13px] py-[5px] text-[0.7rem] tracking-[0.08em] uppercase text-[var(--charcoal)] no-underline transition-all hover:border-[var(--gold)] hover:text-[var(--gold)] flex-shrink-0"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          {backLabel}
        </Link>
      )}

      {/* Page title */}
      {title && (
        <span className="font-serif text-[1.05rem] font-medium text-[var(--ink)] tracking-[0.03em] whitespace-nowrap hidden sm:block">
          {title}
        </span>
      )}

      {/* Right slot */}
      <div className="flex items-center gap-2.5 ml-auto">
        {right}

        {/* Notification bell */}
        <button className="relative w-[34px] h-[34px] bg-[rgba(184,147,90,0.07)] border border-[var(--border)] rounded-[var(--radius)] flex items-center justify-center cursor-pointer hover:border-[var(--gold)] transition-all flex-shrink-0">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--charcoal)" strokeWidth="1.8">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
          <div className="absolute top-[-2px] right-[-2px] w-2 h-2 rounded-full bg-[var(--gold)] border-[1.5px] border-[var(--cream)]" />
        </button>

        {/* Avatar */}
        {profile && (
          <div className="w-8 h-8 rounded-full bg-[var(--parchment)] shadow-[0_0_0_2px_var(--gold)] flex items-center justify-center font-serif text-[0.8rem] font-semibold text-[var(--gold)] flex-shrink-0">
            {initials}
          </div>
        )}

        {/* User info (desktop) */}
        {profile && (
          <div className="hidden sm:block">
            <div className="text-[0.78rem] font-medium text-[var(--ink)] leading-[1.2]">{profile.full_name}</div>
            <div className="text-[0.62rem] text-[var(--text-sec)]">
              {profile.role === "admin" ? "Super Administrator" : "Investor"}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}