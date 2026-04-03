import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  accentLeft?: boolean;
  padding?: boolean;
}

export function Card({ children, className, hover = false, accentLeft = false, padding = false }: CardProps) {
  return (
    <div
      className={cn(
        "bg-[var(--surface)] border border-[var(--border)] rounded-[10px] relative overflow-hidden transition-all duration-300",
        hover && "hover:border-[rgba(184,147,90,0.3)] hover:shadow-[0_6px_24px_rgba(184,147,90,0.07)] hover:-translate-y-px",
        accentLeft && "before:content-[''] before:absolute before:top-0 before:left-0 before:w-[2px] before:h-0 before:bg-[var(--gold)] before:transition-all before:duration-400 hover:before:h-full",
        padding && "p-6",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHead({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("px-5 py-[18px] border-b border-[var(--border)] flex items-center justify-between flex-wrap gap-2.5", className)}>
      {children}
    </div>
  );
}

export function CardBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("p-5", className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("font-serif text-[1.1rem] font-normal text-[var(--ink)]", className)}>
      {children}
    </div>
  );
}