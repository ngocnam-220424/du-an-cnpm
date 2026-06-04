import { AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { StatusPill } from "@/components/StatusPill";
import CartBar from "@/components/customer/CartBar";
import MenuItemCard from "@/components/customer/MenuItemCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { extractApiError } from "@/services/api";
import { useStore } from "@/store/useStore";

export default function CustomerMenuPage() {
  const { tableName } = useParams();
  const tables = useStore((state) => state.tables);
  const menuItems = useStore((state) => state.menuItems);
  const customerCart = useStore((state) => state.customerCart);
  const fetchTables = useStore((state) => state.fetchTables);
  const fetchMenuItems = useStore((state) => state.fetchMenuItems);
  const syncCustomerCartTable = useStore((state) => state.syncCustomerCartTable);
  const addCustomerItem = useStore((state) => state.addCustomerItem);
  const submitCustomerOrder = useStore((state) => state.submitCustomerOrder);
  const requestCustomerPayment = useStore((state) => state.requestCustomerPayment);

  const [notice, setNotice] = useState("");
  const [danger, setDanger] = useState("");
  const [sending, setSending] = useState(false);
  const [requestingPayment, setRequestingPayment] = useState(false);

  useEffect(() => {
    fetchTables().catch(() => undefined);
    fetchMenuItems().catch(() => undefined);

    const intervalId = window.setInterval(() => {
      fetchTables().catch(() => undefined);
    }, 8000);

    return () => window.clearInterval(intervalId);
  }, [fetchMenuItems, fetchTables]);

  const currentTable = useMemo(() => {
    const decodedName = decodeURIComponent(tableName || "").toLowerCase();
    return tables.find((table) => table.name.toLowerCase() === decodedName) || null;
  }, [tableName, tables]);

  useEffect(() => {
    if (currentTable) {
      syncCustomerCartTable(currentTable);
    }
  }, [currentTable, syncCustomerCartTable]);

  const groupedMenu = useMemo(
    () => [
      { title: "Cà phê", items: menuItems.filter((item) => item.category === "COFFEE") },
      { title: "Trà", items: menuItems.filter((item) => item.category === "TEA") },
      { title: "Bánh", items: menuItems.filter((item) => item.category === "CAKE") },
    ],
    [menuItems]
  );

  const quantityMap = useMemo(() => {
    return customerCart.items.reduce((map, item) => {
      map.set(item.menuItemId, item.quantity);
      return map;
    }, new Map());
  }, [customerCart.items]);

  async function handleSubmitOrder() {
    if (!currentTable) {
      setDanger("Không tìm thấy bàn để gửi gọi món.");
      return;
    }

    try {
      setSending(true);
      await submitCustomerOrder(currentTable);
      setNotice("Gọi món đã được gửi thành công đến quầy.");
      setDanger("");
    } catch (error) {
      setDanger(extractApiError(error));
    } finally {
      setSending(false);
    }
  }

  async function handleRequestPayment() {
    if (!currentTable) {
      setDanger("Không tìm thấy bàn để gửi yêu cầu thanh toán.");
      return;
    }

    try {
      setRequestingPayment(true);
      await requestCustomerPayment(currentTable.id);
      setNotice("Yêu cầu thanh toán đã được gửi đến nhân viên.");
      setDanger("");
    } catch (error) {
      setDanger(extractApiError(error));
    } finally {
      setRequestingPayment(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream px-4 pb-32 pt-4 lg:px-8 lg:pt-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="glass-panel overflow-hidden bg-gradient-to-r from-coffee-900 via-coffee-800 to-sage p-8 text-white">
          <p className="text-sm uppercase tracking-[0.24em] text-white/60">MENU QUÁN</p>
          <h1 className="mt-4 text-4xl font-extrabold">Xin chào quý khách</h1>
          <p className="mt-4 max-w-2xl text-white/75">
            Khám phá menu của quán, chọn món yêu thích và gửi gọi món ngay từ điện thoại.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {currentTable ? (
              <>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm">
                  <Sparkles className="h-4 w-4" />
                  Đang phục vụ tại {currentTable.name}
                </span>
                <StatusPill status={currentTable.uiStatus || currentTable.status} label={currentTable.statusLabel} />
              </>
            ) : (
              <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm">
                Đang tìm thông tin bàn...
              </span>
            )}
          </div>
        </section>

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

        {groupedMenu.map((group) => (
          <Card key={group.title}>
            <CardHeader>
              <CardTitle>{group.title}</CardTitle>
              <CardDescription>Danh mục món được phục vụ tại King&apos;s Coffee.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {group.items.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    quantity={quantityMap.get(item.id) || 0}
                    onAdd={() => currentTable && addCustomerItem(item, currentTable)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <CartBar
        totalQuantity={customerCart.totalQuantity}
        totalAmount={customerCart.totalAmount}
        table={currentTable}
        sending={sending}
        requestingPayment={requestingPayment}
        onSubmit={handleSubmitOrder}
        onRequestPayment={handleRequestPayment}
      />
    </div>
  );
}
