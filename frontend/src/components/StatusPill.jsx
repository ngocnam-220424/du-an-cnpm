import { getTableStatusMeta, isTableStatus } from "@/lib/table-status";
import { cn } from "@/lib/utils";

const fallbackVariants = {
  PAID: "border border-emerald-200 bg-emerald-100 text-emerald-800",
  AVAILABLE: "border border-emerald-200 bg-emerald-100 text-emerald-800",
  OUT_OF_STOCK: "border border-slate-200 bg-slate-100 text-slate-700",
};

export function StatusPill({ status, label, className }) {
  const classes = isTableStatus(status)
    ? getTableStatusMeta(status).badgeClass
    : fallbackVariants[status] || "border border-coffee-200 bg-latte text-coffee-700";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        classes,
        className
      )}
    >
      {label || status}
    </span>
  );
}
