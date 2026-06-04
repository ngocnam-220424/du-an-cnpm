import { Armchair, CheckCircle2, Coffee, CreditCard, RefreshCw } from "lucide-react";

import { StatusPill } from "@/components/StatusPill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getTableStatusMeta, matchesTableFilter } from "@/lib/table-status";
import { cn, formatCurrency } from "@/lib/utils";

const statusStats = [
  { key: "empty", icon: Armchair },
  { key: "ordering", icon: Coffee },
  { key: "confirmed", icon: CheckCircle2 },
  { key: "payment", icon: CreditCard },
];

export default function TableGrid({ tables, selectedTableId, onSelect, onRefresh }) {
  const summary = statusStats.map((status) => {
    const meta = getTableStatusMeta(status.key);

    return {
      ...status,
      ...meta,
      value: tables.filter((table) => matchesTableFilter(table, status.key)).length,
    };
  });

  return (
    <Card className="flex h-full min-h-0 flex-col overflow-hidden">
      <CardHeader className="shrink-0 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle>Dashboard bàn phục vụ</CardTitle>
          <CardDescription>Chạm vào bàn để xem hoặc tạo đơn hàng mới.</CardDescription>
        </div>
        <Button size="sm" variant="outline" onClick={onRefresh}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Làm mới
        </Button>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
        <div className="grid shrink-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summary.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.key}
                className={cn("rounded-3xl border px-4 py-3", item.summaryCardClass)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-2xl",
                      item.summaryIconClass
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em]">{item.label}</p>
                    <p className="mt-1 text-xl font-bold">{item.value}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
            {tables.map((table) => {
              const meta = getTableStatusMeta(table.uiStatus || table.status);

              return (
                <button
                  key={table.id}
                  type="button"
                  onClick={() => onSelect(table.id)}
                  className={cn(
                    "rounded-[1.75rem] border p-4 text-left transition-all",
                    meta.tableCardClass,
                    selectedTableId === table.id && "ring-2 ring-sage/25 ring-offset-2 ring-offset-cream"
                  )}
                >
                  <div className="mb-4 h-1.5 rounded-full bg-white/70">
                    <div className={cn("h-full w-16 rounded-full", meta.tableAccentClass)} />
                  </div>

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-coffee-500">Bàn</p>
                      <p className="mt-1 text-xl font-bold text-ink">{table.name}</p>
                    </div>
                    <StatusPill status={table.uiStatus || table.status} label={table.statusLabel} />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-3xl bg-white/75 p-3">
                      <p className="text-[11px] uppercase tracking-[0.12em] text-coffee-400">Số món</p>
                      <p className="mt-1 text-base font-bold text-ink">{table.itemCount || 0}</p>
                    </div>
                    <div className="rounded-3xl bg-white/75 p-3">
                      <p className="text-[11px] uppercase tracking-[0.12em] text-coffee-400">Tổng tiền</p>
                      <p className="mt-1 text-xs font-bold text-emerald">
                        {formatCurrency(table.totalAmount || 0)}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
