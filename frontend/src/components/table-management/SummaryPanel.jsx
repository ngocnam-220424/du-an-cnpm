import { Armchair, CircleDollarSign, Coffee, ReceiptText } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getTableStatusMeta, isActiveTable, matchesTableFilter } from "@/lib/table-status";
import { cn, formatCurrency } from "@/lib/utils";

export default function SummaryPanel({ tables, todayRevenue }) {
  const stats = [
    {
      key: "ordering",
      label: "Số bàn đang dùng",
      value: tables.filter((table) => isActiveTable(table.uiStatus || table.status)).length,
      icon: Coffee,
      classes: getTableStatusMeta("ordering"),
    },
    {
      key: "empty",
      label: "Số bàn trống",
      value: tables.filter((table) => matchesTableFilter(table, "empty")).length,
      icon: Armchair,
      classes: getTableStatusMeta("empty"),
    },
    {
      key: "revenue",
      label: "Tổng doanh thu hôm nay",
      value: formatCurrency(todayRevenue),
      icon: CircleDollarSign,
      classes: getTableStatusMeta("confirmed"),
    },
  ];

  const breakdown = ["empty", "ordering", "confirmed", "payment"].map((status) => ({
    ...getTableStatusMeta(status),
    value: tables.filter((table) => matchesTableFilter(table, status)).length,
  }));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Tổng quan hôm nay</CardTitle>
        <CardDescription>Quan sát nhanh tình trạng vận hành của toàn bộ khu vực bàn.</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.key}
              className={cn("rounded-4xl border p-4", stat.classes.summaryCardClass)}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-2xl",
                    stat.classes.summaryIconClass
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}

        <div className="rounded-4xl border border-coffee-100 bg-white/75 p-4">
          <div className="mb-4 flex items-center gap-2 text-coffee-700">
            <ReceiptText className="h-4 w-4" />
            <p className="text-sm font-semibold">Chi tiết trạng thái bàn</p>
          </div>

          <div className="space-y-3">
            {breakdown.map((item) => (
              <div key={item.key} className="flex items-center justify-between rounded-3xl bg-latte/60 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className={cn("h-3 w-3 rounded-full", item.tableAccentClass)} />
                  <span className="text-sm font-medium text-ink">{item.label}</span>
                </div>
                <span className="text-sm font-bold text-coffee-700">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
