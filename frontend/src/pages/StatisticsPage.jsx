import { BarChart3, CalendarDays, Coffee, ReceiptText, Table2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { extractApiError, statisticsApi } from "@/services/api";
import { formatCurrency } from "@/lib/utils";

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

export default function StatisticsPage() {
  const [date, setDate] = useState(todayValue());
  const [data, setData] = useState(null);
  const [danger, setDanger] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadStatistics(targetDate = date) {
    setLoading(true);
    setDanger("");
    try {
      const response = await statisticsApi.daily(targetDate);
      setData(response);
    } catch (error) {
      setDanger(extractApiError(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStatistics(date);
  }, [date]);

  const topItem = useMemo(() => data?.revenueByItem?.[0], [data]);
  const topTable = useMemo(() => data?.revenueByTable?.[0], [data]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Thống kê doanh thu</CardTitle>
            <CardDescription>Thống kê tổng doanh thu theo món, theo bàn và tổng doanh thu trong ngày.</CardDescription>
          </div>
          <div className="relative w-full md:w-64">
            <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-400" />
            <Input className="pl-10" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </div>
        </CardHeader>
        {danger && <CardContent><div className="rounded-3xl bg-rose-100 p-4 text-sm font-semibold text-rose-700">{danger}</div></CardContent>}
      </Card>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-coffee-500">Tổng doanh thu</p>
              <p className="mt-2 text-2xl font-extrabold text-ink">{formatCurrency(data?.totalRevenue || 0)}</p>
            </div>
            <BarChart3 className="h-9 w-9 text-sage" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-coffee-500">Tổng số đơn</p>
              <p className="mt-2 text-2xl font-extrabold text-ink">{data?.totalOrders || 0}</p>
            </div>
            <ReceiptText className="h-9 w-9 text-sage" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-coffee-500">Món đã bán</p>
              <p className="mt-2 text-2xl font-extrabold text-ink">{data?.totalItemsSold || 0}</p>
            </div>
            <Coffee className="h-9 w-9 text-sage" />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <p className="text-sm text-coffee-500">Bàn doanh thu cao nhất</p>
            <p className="mt-2 text-xl font-extrabold text-ink">{topTable?.tableName || "--"}</p>
            <p className="mt-1 text-sm text-coffee-500">{formatCurrency(topTable?.revenue || 0)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Doanh thu từng món trong ngày</CardTitle>
            <CardDescription>Món bán chạy nhất: {topItem?.itemName || "chưa có dữ liệu"}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-4xl border border-coffee-100 bg-white/70">
              <div className="grid grid-cols-[1.3fr_0.7fr_0.9fr] gap-3 bg-latte/80 px-4 py-3 text-sm font-bold text-coffee-700">
                <span>Món</span>
                <span>Số lượng</span>
                <span>Doanh thu</span>
              </div>
              {data?.revenueByItem?.map((item) => (
                <div key={item.menuItemId} className="grid grid-cols-[1.3fr_0.7fr_0.9fr] gap-3 border-t border-coffee-100 px-4 py-4 text-sm">
                  <span className="font-bold text-ink">{item.itemName}</span>
                  <span className="text-coffee-700">{item.quantitySold}</span>
                  <span className="font-bold text-emerald">{formatCurrency(item.revenue)}</span>
                </div>
              ))}
              {!data?.revenueByItem?.length && <div className="p-8 text-center text-coffee-500">{loading ? "Đang tải thống kê..." : "Chưa có doanh thu theo món."}</div>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Doanh thu mỗi bàn trong ngày</CardTitle>
            <CardDescription>Tổng hợp số đơn và doanh thu theo từng bàn.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-4xl border border-coffee-100 bg-white/70">
              <div className="grid grid-cols-[1fr_0.7fr_1fr] gap-3 bg-latte/80 px-4 py-3 text-sm font-bold text-coffee-700">
                <span>Bàn</span>
                <span>Số đơn</span>
                <span>Doanh thu</span>
              </div>
              {data?.revenueByTable?.map((table) => (
                <div key={table.tableId} className="grid grid-cols-[1fr_0.7fr_1fr] gap-3 border-t border-coffee-100 px-4 py-4 text-sm">
                  <span className="flex items-center gap-2 font-bold text-ink"><Table2 className="h-4 w-4" />{table.tableName}</span>
                  <span className="text-coffee-700">{table.orderCount}</span>
                  <span className="font-bold text-emerald">{formatCurrency(table.revenue)}</span>
                </div>
              ))}
              {!data?.revenueByTable?.length && <div className="p-8 text-center text-coffee-500">{loading ? "Đang tải thống kê..." : "Chưa có doanh thu theo bàn."}</div>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
