"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/app";

interface AdminSidebarProps {
  profile: Profile | null;
  open?: boolean;
  onClose?: () => void;
  pendingDeposits?: number;
  pendingWithdrawals?: number;
}

const NAV_MAIN = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>,
  },
  {
    href: "/admin/users",
    label: "User Management",
    icon: <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  },
  {
    href: "/admin/seasons",
    label: "Season Management",
    icon: <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
  },
];

const NAV_REQUESTS = [
  {
    href: "/admin/withdrawals",
    label: "Withdraw Requests",
    badgeKey: "withdrawals" as const,
    icon: <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>,
  },
  {
    href: "/admin/deposits",
    label: "Deposit Requests",
    badgeKey: "deposits" as const,
    icon: <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>,
  },
];

const NAV_RECORDS = [
  {
    href: "/admin/transactions",
    label: "Transaction History",
    icon: <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: <svg fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 010 14.14M4.93 4.93a10 10 0 000 14.14"/></svg>,
  },
];

function LogoMark() {
  return (
    <div className="w-[30px] h-[30px] bg-[var(--ink)] rounded-[var(--radius)] flex items-center justify-center relative overflow-hidden flex-shrink-0">
      <div className="absolute bottom-[5px] left-1/2 -translate-x-1/2 w-[13px] h-[1.5px] bg-[var(--gold)] rounded-sm"
        style={{ boxShadow: "0 -4px 0 var(--gold-light), 0 -8px 0 var(--cream)" }} />
    </div>
  );
}

export function AdminSidebar({ profile, open = false, onClose, pendingDeposits = 0, pendingWithdrawals = 0 }: AdminSidebarProps) {
  const pathname = usePathname();

  const sectionLabel = (label: string) => (
    <span className="text-[0.58rem] tracking-[0.18em] uppercase text-[var(--text-sec)] px-[10px] pt-[10px] pb-1 block">
      {label}
    </span>
  );

  const navItem = (item: { href: string; label: string; icon: React.ReactNode; badge?: number }) => {
    const active = pathname === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClose}
        className={cn(
          "flex items-center gap-[10px] px-3 py-[9px] rounded-[var(--radius)] text-[0.78rem] tracking-[0.04em] no-underline transition-all duration-200 border",
          active
            ? "bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)] [&_svg]:stroke-[var(--gold)]"
            : "text-[var(--charcoal)] border-transparent hover:bg-[rgba(184,147,90,0.07)] hover:text-[var(--gold)] hover:border-[var(--border)]"
        )}
      >
        <span className="w-4 h-4 flex-shrink-0">{item.icon}</span>
        <span className="flex-1">{item.label}</span>
        {!!item.badge && (
          <span className={cn(
            "ml-auto text-[0.58rem] font-semibold px-[7px] py-[2px] rounded-full min-w-[20px] text-center",
            active ? "bg-[var(--gold-light)] text-[var(--ink)]" : "bg-[var(--gold)] text-[var(--cream)]"
          )}>{item.badge}</span>
        )}
      </Link>
    );
  };

  const initials = profile?.full_name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() ?? "AD";

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[350] bg-[rgba(28,28,28,0.4)] backdrop-blur-[4px] lg:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          "fixed top-0 left-0 bottom-0 w-[240px] z-[400] flex flex-col",
          "bg-[rgba(250,247,242,0.97)] backdrop-blur-[24px] border-r border-[var(--border)]",
          "transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-y-auto",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="px-[18px] py-5 border-b border-[var(--border)] flex items-center gap-[10px] flex-shrink-0">
          <LogoMark />
          <div>
            <div className="font-serif text-[1.18rem] font-semibold text-[var(--ink)] tracking-[0.04em] leading-none">
              Vault<span className="text-[var(--gold)]">X</span>
            </div>
            <span className="text-[0.55rem] tracking-[0.14em] uppercase text-[var(--gold)] bg-[rgba(184,147,90,0.1)] border border-[var(--border)] rounded-full px-[7px] py-[2px] mt-[3px] inline-block">
              Admin Panel
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-[10px] py-[14px] flex flex-col gap-[2px]">
          {sectionLabel("Main")}
          {NAV_MAIN.map((item) => navItem(item))}

          {sectionLabel("Requests")}
          {NAV_REQUESTS.map((item) =>
            navItem({
              ...item,
              badge: item.badgeKey === "deposits" ? pendingDeposits : pendingWithdrawals,
            })
          )}

          {sectionLabel("Records")}
          {NAV_RECORDS.map((item) => navItem(item))}
        </nav>

        {/* User */}
        <div className="px-[10px] pb-[14px] pt-[14px] border-t border-[var(--border)] flex-shrink-0">
          <div className="flex items-center gap-[9px] px-[10px] py-2 rounded-[var(--radius)] cursor-pointer hover:bg-[rgba(184,147,90,0.06)] transition-colors">
            <div className="w-8 h-8 rounded-full bg-[var(--parchment)] shadow-[0_0_0_2px_var(--gold)] flex items-center justify-center font-serif text-[0.8rem] font-semibold text-[var(--gold)] flex-shrink-0">
              {initials}
            </div>
            <div>
              <div className="text-[0.78rem] font-medium text-[var(--ink)] leading-[1.2]">{profile?.full_name ?? "Admin"}</div>
              <div className="text-[0.62rem] text-[var(--text-sec)]">Super Administrator</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}