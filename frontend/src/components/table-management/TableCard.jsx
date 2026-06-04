import { Coins, Soup, TableProperties } from "lucide-react";

import { StatusPill } from "@/components/StatusPill";
import { getTableStatusMeta } from "@/lib/table-status";
import { cn, formatCurrency } from "@/lib/utils";

export default function TableCard({ table }) {
  const statusKey = table.uiStatus || table.status;
  const meta = getTableStatusMeta(statusKey);

  return (
    <div className={cn("rounded-[1.75rem] border p-4 shadow-sm transition-all", meta.tableCardClass)}>
      <div className="mb-4 h-1.5 rounded-full bg-white/70">
        <div className={cn("h-full w-16 rounded-full", meta.tableAccentClass)} />
      </div>

      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-coffee-500">Mã bàn</p>
          <p className="mt-1 text-xl font-bold text-ink">{table.name}</p>
        </div>
        <StatusPill status={statusKey} label={meta.label} />
      </div>

      <div className="mt-4 grid gap-3">
        <div className="rounded-3xl bg-white/80 p-3">
          <div className="flex items-center gap-2 text-coffee-600">
            <TableProperties className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.12em]">Trạng thái</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-ink">{meta.label}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-3xl bg-white/80 p-3">
            <div className="flex items-center gap-2 text-coffee-600">
              <Soup className="h-4 w-4" />
              <span className="text-xs uppercase tracking-[0.12em]">Số món</span>
            </div>
            <p className="mt-2 text-lg font-bold text-ink">{table.itemCount}</p>
          </div>

          <div className="rounded-3xl bg-white/80 p-3">
            <div className="flex items-center gap-2 text-coffee-600">
              <Coins className="h-4 w-4" />
              <span className="text-xs uppercase tracking-[0.12em]">Tổng tiền</span>
            </div>
            <p className="mt-2 text-sm font-bold text-emerald">{formatCurrency(table.totalAmount)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
