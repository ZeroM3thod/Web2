"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { fmtBalance } from "@/lib/utils";
import type { Profile } from "@/types/app";

interface UserSidebarProps {
  profile: Profile | null;
  open?: boolean;
  onClose?: () => void;
}

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
  )},
  { href: "/seasons", label: "Seasons", icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
  )},
  { href: "/deposit", label: "Deposit", icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
  )},
  { href: "/withdraw", label: "Withdraw", icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
  )},
  { href: "/referral", label: "Referral", icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
  )},
  { href: "/support", label: "Support", icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
  )},
  { href: "/profile", label: "Profile", icon: (
    <svg fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  )},
];

function LogoMark() {
  return (
    <div className="w-[30px] h-[30px] bg-[var(--ink)] rounded-[var(--radius)] flex items-center justify-center relative overflow-hidden flex-shrink-0">
      <div className="absolute bottom-[5px] left-1/2 -translate-x-1/2 w-[13px] h-[1.5px] bg-[var(--gold)] rounded-sm"
        style={{ boxShadow: "0 -4px 0 var(--gold-light), 0 -8px 0 var(--cream)" }} />
    </div>
  );
}

export function UserSidebar({ profile, open = false, onClose }: UserSidebarProps) {
  const pathname = usePathname();
  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <>
      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 z-[350] bg-[rgba(28,28,28,0.4)] backdrop-blur-[4px] lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 bottom-0 w-[220px] z-[400] flex flex-col",
          "bg-[rgba(246,241,233,0.92)] backdrop-blur-[16px] border-r border-[var(--border)]",
          "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "overflow-y-auto",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="px-[22px] pb-7 pt-7 border-b border-[var(--border)] flex-shrink-0">
          <Link href="/" className="no-underline flex items-center gap-[9px]">
            <LogoMark />
            <span className="font-serif text-[1.3rem] font-semibold text-[var(--ink)] tracking-[0.05em] ml-[9px]">
              Vault<span className="text-[var(--gold)]">X</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 pt-5 pb-5 flex flex-col gap-[2px]">
          {NAV.map((item) => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-[11px] px-[22px] py-[11px] text-[0.79rem] tracking-[0.04em] no-underline transition-all duration-200 relative",
                  "before:content-[''] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-[2px] before:bg-[var(--gold)] before:rounded-r-[2px] before:transition-all before:duration-250",
                  active
                    ? "text-[var(--ink)] bg-[rgba(184,147,90,0.08)] before:h-[20px]"
                    : "text-[var(--text-sec)] hover:text-[var(--ink)] hover:bg-[rgba(184,147,90,0.06)] before:h-0"
                )}
              >
                <span className={cn("w-4 h-4 flex-shrink-0", active ? "opacity-100" : "opacity-70")}>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="px-[22px] pt-5 border-t border-[var(--border)] flex-shrink-0 pb-5">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-[34px] h-[34px] rounded-full bg-[var(--parchment)] border-[1.5px] border-[rgba(184,147,90,0.28)] flex items-center justify-center font-serif text-[0.95rem] font-semibold text-[var(--gold)] flex-shrink-0">
              {initials}
            </div>
            <div>
              <div className="text-[0.8rem] font-medium text-[var(--ink)] leading-[1.2]">{profile?.full_name ?? "Loading…"}</div>
              <div className="text-[0.68rem] text-[var(--text-sec)] tracking-[0.04em]">
                {profile?.username ? `@${profile.username}` : "Investor"}
              </div>
            </div>
          </div>
          {profile && (
            <div className="flex items-center justify-between bg-[rgba(184,147,90,0.07)] border border-[var(--border)] rounded-[6px] px-3 py-[9px]">
              <span className="text-[0.62rem] tracking-[0.12em] uppercase text-[var(--text-sec)]">Balance</span>
              <span className="font-serif text-[1rem] font-medium text-[var(--gold)]">
                {fmtBalance(profile.balance)}
              </span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}