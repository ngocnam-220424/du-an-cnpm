import { Plus, ShoppingBag } from "lucide-react";

import { StatusPill } from "@/components/StatusPill";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { resolveAssetUrl } from "@/services/api";

export default function MenuItemCard({ item, quantity, onAdd }) {
  return (
    <div className="overflow-hidden rounded-4xl border border-coffee-100 bg-white/80 shadow-sm">
      <img src={resolveAssetUrl(item.image)} alt={item.name} className="h-48 w-full object-cover" />
      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-coffee-500">{item.categoryLabel}</p>
            <h3 className="mt-1 text-lg font-bold text-ink">{item.name}</h3>
          </div>
          <StatusPill status={item.status} label={item.statusLabel} />
        </div>

        <div className="flex items-center justify-between">
          <p className="text-base font-bold text-emerald">{formatCurrency(item.price)}</p>
          {quantity > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">
              <ShoppingBag className="h-3.5 w-3.5" />
              {quantity} món
            </span>
          )}
        </div>

        <Button
          className="w-full"
          disabled={item.status !== "AVAILABLE"}
          onClick={() => onAdd(item)}
        >
          <Plus className="mr-2 h-4 w-4" />
          Chọn món
        </Button>
      </div>
    </div>
  );
}
