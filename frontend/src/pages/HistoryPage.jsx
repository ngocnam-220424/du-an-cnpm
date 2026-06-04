import { Search } from "lucide-react";
import { useEffect, useState } from "react";

import { StatusPill } from "@/components/StatusPill";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import OrderDetailPage from "@/pages/OrderDetailPage";
import { extractApiError } from "@/services/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { useStore } from "@/store/useStore";

export default function HistoryPage() {
  const history = useStore((state) => state.history);
  const historyDate = useStore((state) => state.historyDate);
  const fetchHistory = useStore((state) => state.fetchHistory);
  const fetchOrderDetail = useStore((state) => state.fetchOrderDetail);

  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [danger, setDanger] = useState("");

  useEffect(() => {
    fetchHistory(historyDate);
  }, [fetchHistory, historyDate]);

  useEffect(() => {
    if (!history.length) {
      setSelectedOrderId(null);
      setSelectedOrder(null);
      return;
    }

    if (!history.some((order) => order.id === selectedOrderId)) {
      setSelectedOrderId(history[0].id);
    }
  }, [history, selectedOrderId]);

  useEffect(() => {
    if (!selectedOrderId) {
      return;
    }

    let cancelled = false;

    fetchOrderDetail(selectedOrderId)
      .then((order) => {
        if (!cancelled) {
          setSelectedOrder(order);
          setDanger("");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setDanger(extractApiError(error));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [fetchOrderDetail, selectedOrderId]);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử đơn hàng</CardTitle>
          <CardDescription>Lọc theo ngày và xem chi tiết từng đơn đã phục vụ.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-coffee-400" />
            <Input
              className="pl-10"
              type="date"
              value={historyDate}
              onChange={(event) => fetchHistory(event.target.value)}
            />
          </div>

          <div className="space-y-3">
            {history.map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => {
                  setSelectedOrderId(order.id);
                  setDanger("");
                }}
                className={`w-full rounded-4xl border p-4 text-left transition-all ${
                  selectedOrderId === order.id
                    ? "border-sage bg-sage/10"
                    : "border-coffee-100 bg-white/75 hover:border-coffee-200"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-coffee-500">Đơn #{order.id}</p>
                    <p className="mt-1 text-lg font-bold text-ink">
                      {order.tableName} · {formatCurrency(order.total)}
                    </p>
                  </div>
                  <StatusPill status={order.status} label={order.statusLabel} />
                </div>
                <p className="mt-3 text-sm text-coffee-500">
                  {formatDateTime(order.createdAt)} · {order.itemCount} món
                </p>
              </button>
            ))}

            {!history.length && (
              <div className="rounded-4xl border border-dashed border-coffee-200 bg-latte/50 p-8 text-center text-coffee-500">
                Không có đơn hàng trong ngày đã chọn.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <OrderDetailPage order={selectedOrder} danger={danger} />
    </div>
  );
}
