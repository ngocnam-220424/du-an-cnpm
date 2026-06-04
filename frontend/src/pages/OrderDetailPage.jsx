import { AlertCircle } from "lucide-react";

import { StatusPill } from "@/components/StatusPill";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export default function OrderDetailPage({ order, danger }) {
  const payment = order?.payment ?? null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Chi tiết đơn</CardTitle>
        <CardDescription>Kiểm tra món và thông tin thanh toán của đơn hàng.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {danger && (
          <div
            className={`rounded-3xl border px-4 py-3 text-sm ${
              danger
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald/20 bg-emerald/10 text-emerald"
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <span>{danger}</span>
            </div>
          </div>
        )}

        {order ? (
          <>
            <div className="surface-muted space-y-3 px-4 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-coffee-500">Đơn #{order.id}</p>
                  <p className="mt-1 text-2xl font-bold text-ink">{order.tableName}</p>
                </div>
                <StatusPill status={order.status} label={order.statusLabel} />
              </div>
              <p className="text-sm text-coffee-500">Tạo lúc {formatDateTime(order.createdAt)}</p>
            </div>

            <div className="space-y-3">
              {order.items.map((item) => (
                <div key={item.menuItemId} className="rounded-3xl border border-coffee-100 bg-white/75 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-ink">{item.name}</p>
                      <p className="mt-1 text-sm text-coffee-500">
                        {item.quantity} x {formatCurrency(item.price)}
                      </p>
                    </div>
                    <p className="font-bold text-emerald">{formatCurrency(item.lineTotal)}</p>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            <div className="rounded-3xl border border-coffee-100 bg-white/80 px-4 py-4">
              <p className="text-sm font-semibold text-coffee-700">Thông tin thanh toán</p>
              {payment ? (
                <div className="mt-3 space-y-2 text-sm text-coffee-600">
                  <p>
                    Phương thức: <span className="font-semibold text-ink">{payment.method}</span>
                  </p>
                  <p>
                    Số tiền khách đưa:{" "}
                    <span className="font-semibold text-ink">{formatCurrency(payment.cashReceived)}</span>
                  </p>
                  <p>
                    Tiền thối:{" "}
                    <span className="font-semibold text-emerald">
                      {formatCurrency(payment.changeAmount)}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="mt-3 text-sm text-coffee-500">Chưa có thông tin thanh toán.</p>
              )}
            </div>

            <div className="flex items-center justify-between text-lg font-bold text-ink">
              <span>Tổng cộng</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </>
        ) : (
          <div className="rounded-4xl border border-dashed border-coffee-200 bg-latte/50 p-8 text-center text-coffee-500">
            Chọn một đơn hàng để xem chi tiết.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
