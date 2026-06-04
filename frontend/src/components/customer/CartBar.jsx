import { CreditCard, Send, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/StatusPill";
import { formatCurrency } from "@/lib/utils";

export default function CartBar({
  totalQuantity,
  totalAmount,
  table,
  sending,
  requestingPayment,
  onSubmit,
  onRequestPayment,
}) {
  const canSubmit = totalQuantity > 0 && !sending;
  const canRequestPayment = Boolean(table?.activeOrderId || table?.itemCount) && !requestingPayment;

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-5xl rounded-[1.75rem] border border-coffee-200 bg-white/95 p-4 shadow-2xl shadow-coffee-900/10 backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-white">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-base font-bold text-ink">
                {table?.name ? `Giỏ món của ${table.name}` : "Giỏ món của quý khách"}
              </p>
              {table ? <StatusPill status={table.uiStatus || table.status} label={table.statusLabel} /> : null}
            </div>
            <p className="mt-1 text-sm text-coffee-600">
              {totalQuantity} món đã chọn · {formatCurrency(totalAmount)}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            variant="outline"
            disabled={!canRequestPayment}
            onClick={onRequestPayment}
          >
            <CreditCard className="mr-2 h-4 w-4" />
            {requestingPayment ? "Đang gửi..." : "Yêu cầu thanh toán"}
          </Button>
          <Button disabled={!canSubmit} onClick={onSubmit}>
            <Send className="mr-2 h-4 w-4" />
            {sending ? "Đang gửi gọi món..." : "Gửi gọi món"}
          </Button>
        </div>
      </div>
    </div>
  );
}
