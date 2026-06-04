import { useEffect, useMemo } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SummaryPanel from "@/components/table-management/SummaryPanel";
import TableFilter from "@/components/table-management/TableFilter";
import TableManagementGrid from "@/components/table-management/TableGrid";
import { matchesTableFilter } from "@/lib/table-status";
import { useStore } from "@/store/useStore";

export default function TableManagementPage() {
  const tables = useStore((state) => state.tables);
  const history = useStore((state) => state.history);
  const historyDate = useStore((state) => state.historyDate);
  const tableFilter = useStore((state) => state.tableFilter);
  const setTableFilter = useStore((state) => state.setTableFilter);
  const fetchTables = useStore((state) => state.fetchTables);
  const fetchHistory = useStore((state) => state.fetchHistory);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    fetchTables();
    fetchHistory(today);

    const intervalId = window.setInterval(() => {
      fetchTables().catch(() => undefined);
      fetchHistory(today).catch(() => undefined);
    }, 8000);

    return () => window.clearInterval(intervalId);
  }, [fetchHistory, fetchTables]);

  const filteredTables = useMemo(
    () => tables.filter((table) => matchesTableFilter(table, tableFilter)),
    [tableFilter, tables]
  );

  const todayRevenue = useMemo(
    () =>
      history
        .filter((order) => order.status === "PAID")
        .reduce((total, order) => total + Number(order.total || 0), 0),
    [history]
  );

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
      <Card className="min-h-[680px]">
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Quản lý bàn</CardTitle>
            <CardDescription>
              Theo dõi trạng thái bàn, số món và tổng tiền trong thời gian thực.
            </CardDescription>
          </div>
          <TableFilter value={tableFilter} onChange={setTableFilter} />
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-3xl bg-latte/70 px-4 py-3">
            <p className="text-sm text-coffee-600">
              Bộ lọc hiện tại: <span className="font-semibold text-ink">{historyDate}</span>
            </p>
            <p className="text-sm font-semibold text-coffee-700">
              Hiển thị {filteredTables.length} / {tables.length} bàn
            </p>
          </div>

          <TableManagementGrid tables={filteredTables} />
        </CardContent>
      </Card>

      <SummaryPanel tables={tables} todayRevenue={todayRevenue} />
    </div>
  );
}
