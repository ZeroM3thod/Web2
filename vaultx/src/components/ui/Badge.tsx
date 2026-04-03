import { cn } from "@/lib/utils";

type BadgeVariant = "active" | "pending" | "approved" | "completed" | "rejected" | "new" | "suspended" | "open" | "running" | "paused" | "closed";

const variantMap: Record<BadgeVariant, string> = {
  active:    "bg-[rgba(74,103,65,0.1)]   text-[var(--sage)]   border-[rgba(74,103,65,0.2)]",
  approved:  "bg-[rgba(74,103,65,0.1)]   text-[var(--sage)]   border-[rgba(74,103,65,0.2)]",
  completed: "bg-[rgba(74,103,65,0.08)]  text-[var(--sage-light)] border-[rgba(74,103,65,0.15)]",
  open:      "bg-[rgba(74,103,65,0.1)]   text-[var(--sage)]   border-[rgba(74,103,65,0.2)]",
  running:   "bg-[rgba(74,103,65,0.1)]   text-[var(--sage)]   border-[rgba(74,103,65,0.2)]",
  pending:   "bg-[rgba(184,147,90,0.1)]  text-[var(--gold-dark)] border-[var(--border)]",
  paused:    "bg-[rgba(184,147,90,0.1)]  text-[var(--gold)]   border-[var(--border)]",
  new:       "bg-[rgba(184,147,90,0.08)] text-[var(--gold-dark)] border-[var(--border)]",
  rejected:  "bg-[rgba(155,58,58,0.08)]  text-[#9b3a3a]       border-[rgba(155,58,58,0.18)]",
  suspended: "bg-[rgba(155,58,58,0.08)]  text-[#9b3a3a]       border-[rgba(155,58,58,0.18)]",
  closed:    "bg-[rgba(28,28,28,0.07)]   text-[var(--text-sec)] border-[rgba(28,28,28,0.1)]",
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  dot?: boolean;
}

export function Badge({ variant = "active", children, className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[4px] px-[10px] py-[3px] rounded-full text-[0.6rem] tracking-[0.08em] uppercase border",
        variantMap[variant] ?? variantMap.active,
        className
      )}
    >
      {dot && (
        <span className={cn(
          "w-[5px] h-[5px] rounded-full flex-shrink-0",
          variant === "active" || variant === "approved" || variant === "completed" || variant === "open" || variant === "running"
            ? "bg-[var(--sage)]" : "bg-current"
        )} />
      )}
      {children}
    </span>
  );
}

// Helper: map status strings to badge variant
export function statusToBadge(status: string): BadgeVariant {
  const map: Record<string, BadgeVariant> = {
    active: "active", suspended: "suspended", pending: "pending",
    approved: "approved", completed: "completed", rejected: "rejected",
    open: "open", running: "running", paused: "paused", closed: "closed",
    new: "new",
  };
  return map[status?.toLowerCase()] ?? "pending";
}