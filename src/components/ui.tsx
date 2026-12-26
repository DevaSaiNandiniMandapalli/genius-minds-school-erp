import Link from "next/link";
import { cn, initials, avatarColor } from "@/lib/utils";

// --- Class constants (shared button/input styles) ---
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-md shadow-brand/20 transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";
export const btnSecondary = "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-brand/40 hover:text-brand disabled:opacity-60";
export const btnDanger = "inline-flex items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-2 text-sm font-semibold text-danger transition-colors hover:bg-danger/20";
export const inputCls = "w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/60 focus:border-brand transition-colors";
export const labelCls = "block text-sm font-medium text-foreground";

// --- Page header ---
export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground lg:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}

// --- Stat card ---
export function StatCard({ label, value, sub, icon: Icon, tone = "brand", href }: {
  label: string; value: string | number; sub?: string; icon: React.ComponentType<{ className?: string }>;
  tone?: "brand" | "info" | "success" | "warning" | "danger"; href?: string;
}) {
  const tones: Record<string, string> = {
    brand: "bg-brand/10 text-brand",
    info: "bg-info/10 text-info",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    danger: "bg-danger/10 text-danger",
  };
  const body = (
    <div className="card group p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold text-foreground">{value}</p>
          {sub && <p className="mt-1.5 text-xs text-muted">{sub}</p>}
        </div>
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl transition-transform group-hover:scale-110", tones[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
  return href ? <Link href={href} className="block">{body}</Link> : body;
}

// --- Badge ---
const badgeTones = {
  brand: "bg-brand/10 text-brand",
  info: "bg-info/10 text-info",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
  neutral: "bg-surface-2 text-muted",
};
export function Badge({ tone = "neutral", children }: { tone?: keyof typeof badgeTones; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", badgeTones[tone])}>{children}</span>;
}

// --- Avatar ---
export function Avatar({ name, id, size = "md" }: { name: string; id: string; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "h-8 w-8 text-[11px]", md: "h-10 w-10 text-xs", lg: "h-14 w-14 text-base" };
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-full font-bold text-white", sizes[size])} style={{ background: avatarColor(id + name) }}>
      {initials(name)}
    </span>
  );
}

// --- Empty state ---
export function EmptyState({ icon: Icon, title, message, children }: {
  icon: React.ComponentType<{ className?: string }>; title: string; message: string; children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-2 text-muted">
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-display text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

// --- Spinner / loading block ---
export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-brand" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

// --- Status badge helper ---
export function statusTone(status: string): keyof typeof badgeTones {
  switch (status) {
    case "present": case "paid": case "active": case "completed": return "success";
    case "late": case "pending": case "partial": case "ongoing": return "warning";
    case "absent": case "overdue": case "inactive": return "danger";
    default: return "neutral";
  }
}