import { CheckCheck, Minus, Plus, ReceiptText, Save, Trash2 } from "lucide-react";
import { useState } from "react";

import { StatusPill } from "@/components/StatusPill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/utils";

export default function OrderPanel({
  table,
  order,
  onIncrease,
  onDecrease,
  onRemove,
  onSave,
  onConfirm,
  onRequestPayment,
  onGoPayment,
}) {
  const [pendingAction, setPendingAction] = useState("");

  const hasOrder = Boolean(order?.items?.length);

  async function runAction(key, callback) {
    try {
      setPendingAction(key);
      await callback();
    } finally {
      setPendingAction("");
    }
  }

  return (
    <Card className="flex h-full min-h-0 flex-col overflow-hidden">
      <CardHeader className="shrink-0">
        <CardTitle>Panel đơn hàng</CardTitle>
        <CardDescription>
          {table ? `Đang thao tác tại ${table.name}` : "Chọn một bàn để bắt đầu tạo đơn"}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
        {table ? (
          <div className="surface-muted shrink-0 flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-coffee-500">Bàn đang chọn</p>
              <p className="mt-1 text-xl font-bold text-ink">{table.name}</p>
            </div>
            <StatusPill
              status={order.status || table.status}
              label={order.statusLabel || table.statusLabel}
            />
          </div>
        ) : (
          <div className="rounded-4xl border border-dashed border-coffee-200 bg-latte/50 p-6 text-center text-coffee-500">
            Chưa có bàn nào được chọn.
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <div className="space-y-3">
            {hasOrder ? (
              order.items.map((item) => (
                <div key={item.menuItemId} className="rounded-3xl border border-coffee-100 bg-white/80 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-semibold text-ink">{item.name}</h4>
                      <p className="mt-1 text-sm text-coffee-500">{formatCurrency(item.price)} / món</p>
                    </div>
                    <button
                      type="button"
                      className="rounded-full bg-rose-50 p-2 text-rose-600 transition-colors hover:bg-rose-100"
                      onClick={() => onRemove(item.menuItemId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 rounded-full bg-latte/70 px-2 py-2">
                      <button
                        type="button"
                        className="rounded-full bg-white p-2 text-coffee-700"
                        onClick={() => onDecrease(item.menuItemId)}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="min-w-8 text-center font-bold text-ink">{item.quantity}</span>
                      <button
                        type="button"
                        className="rounded-full bg-white p-2 text-coffee-700"
                        onClick={() => onIncrease(item.menuItemId)}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="font-bold text-emerald">{formatCurrency(item.lineTotal)}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-4xl border border-dashed border-coffee-200 bg-latte/50 p-8 text-center text-coffee-500">
                Thêm món từ menu để tạo đơn hàng mới.
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 pt-1">
          <Separator className="mb-4" />
          <div className="space-y-4 rounded-4xl bg-coffee-900 p-5 text-white">
            <div className="flex items-center justify-between">
              <p className="text-sm uppercase tracking-[0.16em] text-white/60">Tổng thanh toán</p>
              <p className="text-2xl font-extrabold">{formatCurrency(order.total || 0)}</p>
            </div>

            <div className="grid gap-3">
              <Button
                variant="secondary"
                onClick={() => runAction("save", onSave)}
                disabled={!table || !hasOrder || pendingAction !== ""}
              >
                <Save className="mr-2 h-4 w-4" />
                {pendingAction === "save" ? "Đang lưu..." : "Lưu đơn"}
              </Button>
              <Button
                variant="success"
                onClick={() => runAction("confirm", onConfirm)}
                disabled={!table || !hasOrder || pendingAction !== ""}
              >
                <CheckCheck className="mr-2 h-4 w-4" />
                {pendingAction === "confirm" ? "Đang xác nhận..." : "Xác nhận đơn"}
              </Button>
              <Button
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                onClick={() => runAction("request-payment", onRequestPayment)}
                disabled={!table || !hasOrder || pendingAction !== ""}
              >
                <ReceiptText className="mr-2 h-4 w-4" />
                {pendingAction === "request-payment"
                  ? "Đang gửi yêu cầu..."
                  : "Yêu cầu thanh toán"}
              </Button>
              <Button
                size="lg"
                onClick={onGoPayment}
                disabled={!table || !hasOrder}
                className="bg-white text-coffee-900 hover:bg-cream"
              >
                Mở trang thanh toán
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
