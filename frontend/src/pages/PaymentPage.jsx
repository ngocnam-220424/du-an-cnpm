import { AlertCircle, CheckCircle2, CreditCard, Landmark, QrCode, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { StatusPill } from "@/components/StatusPill";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { extractApiError } from "@/services/api";
import { formatCurrency } from "@/lib/utils";
import { useStore } from "@/store/useStore";

const paymentMethods = [
  { key: "CASH", label: "Tiền mặt", icon: Wallet },
  { key: "CARD", label: "Thẻ", icon: Landmark },
  { key: "QR", label: "QR", icon: QrCode },
];

export default function PaymentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tables = useStore((state) => state.tables);
  const currentOrder = useStore((state) => state.currentOrder);
  const selectedTableId = useStore((state) => state.selectedTableId);
  const fetchTables = useStore((state) => state.fetchTables);
  const loadPaymentOrder = useStore((state) => state.loadPaymentOrder);
  const completePayment = useStore((state) => state.completePayment);

  const [method, setMethod] = useState("CASH");
  const [cash, setCash] = useState("");
  const [notice, setNotice] = useState("");
  const [danger, setDanger] = useState("");
  const [pending, setPending] = useState(false);

  const activeTables = useMemo(
    () => tables.filter((table) => Boolean(table.activeOrderId)),
    [tables]
  );

  const targetTableId = Number(searchParams.get("tableId") || selectedTableId || 0);
  const selectedTable = tables.find((table) => table.id === targetTableId) || null;
  const changeAmount =
    method === "CASH" ? Math.max(Number(cash || 0) - Number(currentOrder.total || 0), 0) : 0;

  useEffect(() => {
    if (!tables.length) {
      fetchTables();
    }
  }, [fetchTables, tables.length]);

  useEffect(() => {
    if (!targetTableId) return;

    loadPaymentOrder(targetTableId).catch((error) => {
      setDanger(extractApiError(error));
    });
  }, [loadPaymentOrder, targetTableId]);

  async function handleTableChange(event) {
    const nextTableId = event.target.value;
    setSearchParams(nextTableId ? { tableId: nextTableId } : {});
    setNotice("");
    setDanger("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setPending(true);
      const response = await completePayment({
        orderId: currentOrder.id,
        method,
        receivedAmount: method === "CASH" ? cash : currentOrder.total,
      });
      setNotice(
        `Thanh toán thành công bằng ${
          paymentMethods.find((item) => item.key === method)?.label
        }. Mã giao dịch #${response.paymentId}.`
      );
      setDanger("");
      setCash("");
    } catch (error) {
      setDanger(extractApiError(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.95fr]">
      <Card>
        <CardHeader>
          <CardTitle>Thanh toán tại quầy</CardTitle>
          <CardDescription>Chọn bàn có đơn mở và hoàn tất thanh toán ngay.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-coffee-700">Chọn bàn cần thanh toán</label>
            <select
              className="h-11 w-full rounded-2xl border border-coffee-200 bg-white/90 px-4 text-sm text-ink outline-none"
              onChange={handleTableChange}
              value={targetTableId || ""}
            >
              <option value="">-- Chọn bàn --</option>
              {activeTables.map((table) => (
                <option key={table.id} value={table.id}>
                  {table.name} - {table.statusLabel}
                </option>
              ))}
            </select>
          </div>

          {selectedTable ? (
            <div className="surface-muted flex items-center justify-between gap-4 px-4 py-4">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-coffee-500">Bàn đang xử lý</p>
                <p className="mt-1 text-xl font-bold text-ink">{selectedTable.name}</p>
              </div>
              <StatusPill status={selectedTable.status} label={selectedTable.statusLabel} />
            </div>
          ) : (
            <div className="rounded-4xl border border-dashed border-coffee-200 bg-latte/50 p-8 text-center text-coffee-500">
              Chọn một bàn có đơn mở để hiển thị hóa đơn.
            </div>
          )}

          {(notice || danger) && (
            <div
              className={`rounded-3xl border px-4 py-3 text-sm ${
                danger
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-emerald/20 bg-emerald/10 text-emerald"
              }`}
            >
              <div className="flex items-center gap-2">
                {danger ? <AlertCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                <span>{danger || notice}</span>
              </div>
            </div>
          )}

          {currentOrder?.id ? (
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="rounded-4xl bg-coffee-900 p-5 text-white">
                <p className="text-sm uppercase tracking-[0.16em] text-white/60">Tổng cần thu</p>
                <p className="mt-2 text-3xl font-extrabold">{formatCurrency(currentOrder.total)}</p>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {paymentMethods.map((paymentMethod) => {
                  const Icon = paymentMethod.icon;
                  const active = method === paymentMethod.key;

                  return (
                    <button
                      key={paymentMethod.key}
                      type="button"
                      onClick={() => setMethod(paymentMethod.key)}
                      className={`rounded-4xl border p-4 text-left transition-all ${
                        active
                          ? "border-sage bg-sage/10 shadow-lg shadow-sage/10"
                          : "border-coffee-100 bg-white/75"
                      }`}
                    >
                      <Icon className="h-5 w-5 text-coffee-700" />
                      <p className="mt-3 font-semibold text-ink">{paymentMethod.label}</p>
                    </button>
                  );
                })}
              </div>

              {method === "CASH" && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-coffee-700">Tiền khách đưa</label>
                  <Input
                    type="number"
                    min="0"
                    value={cash}
                    onChange={(event) => setCash(event.target.value)}
                    placeholder="Nhập số tiền khách đưa"
                  />
                </div>
              )}

              <div className="surface-muted grid gap-4 px-4 py-4 md:grid-cols-2">
                <div>
                  <p className="text-sm text-coffee-500">Phương thức đã chọn</p>
                  <p className="mt-2 text-lg font-bold text-ink">
                    {paymentMethods.find((item) => item.key === method)?.label}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-coffee-500">Tiền thừa</p>
                  <p className="mt-2 text-lg font-bold text-emerald">{formatCurrency(changeAmount)}</p>
                </div>
              </div>

              <Button className="w-full" size="lg" type="submit" disabled={pending}>
                <CreditCard className="mr-2 h-4 w-4" />
                {pending ? "Đang xử lý..." : "Hoàn tất thanh toán"}
              </Button>
            </form>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Chi tiết hóa đơn</CardTitle>
          <CardDescription>Danh sách món và số lượng để kiểm tra trước khi thu tiền.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {currentOrder?.items?.length ? (
            <>
              {currentOrder.items.map((item) => (
                <div key={item.menuItemId} className="rounded-3xl border border-coffee-100 bg-white/75 p-4">
                  <div className="flex items-center justify-between gap-4">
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
              <Separator />
              <div className="flex items-center justify-between text-base font-semibold text-ink">
                <span>Tổng cộng</span>
                <span>{formatCurrency(currentOrder.total)}</span>
              </div>
            </>
          ) : (
            <div className="rounded-4xl border border-dashed border-coffee-200 bg-latte/50 p-8 text-center text-coffee-500">
              Chưa có hóa đơn để hiển thị.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
