import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { StatusPill } from "@/components/StatusPill";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { menuApi, resolveAssetUrl } from "@/services/api";
import { formatCurrency } from "@/lib/utils";

export default function GuestMenuPage() {
  const { tableName } = useParams();
  const [menuItems, setMenuItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    menuApi
      .list()
      .then((response) => setMenuItems(response))
      .catch(() => setError("Không thể tải menu lúc này."));
  }, []);

  const groupedMenu = useMemo(() => {
    return {
      "Cà phê": menuItems.filter((item) => item.category === "COFFEE"),
      "Trà": menuItems.filter((item) => item.category === "TEA"),
      Bánh: menuItems.filter((item) => item.category === "CAKE"),
    };
  }, [menuItems]);

  return (
    <div className="min-h-screen bg-cream p-4 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="glass-panel overflow-hidden bg-gradient-to-r from-coffee-900 via-coffee-800 to-sage p-8 text-white">
          <p className="text-sm uppercase tracking-[0.24em] text-white/60">Menu khách</p>
          <h1 className="mt-4 text-4xl font-extrabold">Xin chào bàn {tableName}</h1>
          <p className="mt-4 max-w-2xl text-white/75">
            Quét QR để xem menu trực tuyến. Khi cần gọi món hoặc thanh toán, vui lòng liên hệ nhân
            viên tại bàn.
          </p>
        </section>

        {error && (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {Object.entries(groupedMenu).map(([title, items]) => (
          <Card key={title}>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>Gợi ý món nổi bật dành cho bàn {tableName}.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <div key={item.id} className="overflow-hidden rounded-4xl border border-coffee-100 bg-white/75">
                    <img src={resolveAssetUrl(item.image)} alt={item.name} className="h-48 w-full object-cover" />
                    <div className="space-y-4 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-lg font-bold text-ink">{item.name}</h3>
                        <StatusPill status={item.status} label={item.statusLabel} />
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-base font-bold text-emerald">{formatCurrency(item.price)}</p>
                        <p className="text-sm text-coffee-500">{item.categoryLabel}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
