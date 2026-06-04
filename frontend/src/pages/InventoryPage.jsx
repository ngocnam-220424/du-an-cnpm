import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, Package, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { extractApiError, inventoryApi } from "@/services/api";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const stockLabels = {
  AVAILABLE: "Còn hàng",
  LOW_STOCK: "Sắp hết",
  OUT_OF_STOCK: "Hết hàng",
};

const transactionLabels = {
  IMPORT: "Nhập kho",
  EXPORT: "Xuất kho",
  SALE: "Bán hàng",
};

function getStockBadgeClass(status) {
  if (status === "OUT_OF_STOCK") {
    return "bg-rose-100 text-rose-700";
  }
  if (status === "LOW_STOCK") {
    return "bg-amber-100 text-amber-700";
  }
  return "bg-emerald/10 text-emerald";
}

export default function InventoryPage() {
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [danger, setDanger] = useState("");

  const filteredItems = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    if (!normalizedKeyword) return items;
    return items.filter((item) => item.name?.toLowerCase().includes(normalizedKeyword));
  }, [items, keyword]);

  const summary = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        acc.total += 1;
        if (item.stockStatus === "OUT_OF_STOCK") acc.out += 1;
        if (item.stockStatus === "LOW_STOCK") acc.low += 1;
        return acc;
      },
      { total: 0, low: 0, out: 0 }
    );
  }, [items]);

  async function loadData() {
    setLoading(true);
    setDanger("");
    try {
      const [inventoryData, transactionData] = await Promise.all([
        inventoryApi.list(),
        inventoryApi.transactions(),
      ]);
      setItems(inventoryData);
      setTransactions(transactionData);
    } catch (error) {
      setDanger(extractApiError(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleStockChange(item, type) {
    const quantity = Number(window.prompt(`Nhập số lượng cần ${type === "import" ? "nhập" : "xuất"} cho ${item.name}:`));
    if (!quantity || quantity <= 0) return;

    const note = window.prompt("Ghi chú", type === "import" ? "Nhập kho thủ công" : "Xuất kho thủ công") || "";

    try {
      setDanger("");
      setMessage("");
      if (type === "import") {
        await inventoryApi.importStock(item.id, { quantity, note });
      } else {
        await inventoryApi.exportStock(item.id, { quantity, note });
      }
      setMessage(`${type === "import" ? "Nhập" : "Xuất"} kho thành công cho ${item.name}`);
      loadData();
    } catch (error) {
      setDanger(extractApiError(error));
    }
  }

  async function handleSettings(item) {
    const unit = window.prompt("Đơn vị tính", item.unit || "món");
    if (unit === null) return;
    const minQuantity = Number(window.prompt("Số lượng cảnh báo sắp hết", item.minQuantity ?? 10));
    if (Number.isNaN(minQuantity) || minQuantity < 0) return;

    try {
      setDanger("");
      setMessage("");
      await inventoryApi.updateSettings(item.id, { unit, minQuantity });
      setMessage(`Đã cập nhật cấu hình kho cho ${item.name}`);
      loadData();
    } catch (error) {
      setDanger(extractApiError(error));
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-coffee-500">Tổng món quản lý</p>
              <p className="mt-2 text-3xl font-extrabold text-ink">{summary.total}</p>
            </div>
            <Package className="h-10 w-10 text-sage" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-coffee-500">Sắp hết hàng</p>
              <p className="mt-2 text-3xl font-extrabold text-amber-600">{summary.low}</p>
            </div>
            <AlertTriangle className="h-10 w-10 text-amber-600" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-sm text-coffee-500">Hết hàng</p>
              <p className="mt-2 text-3xl font-extrabold text-rose-600">{summary.out}</p>
            </div>
            <AlertTriangle className="h-10 w-10 text-rose-600" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Quản lý kho</CardTitle>
            <CardDescription>Quản lý số lượng còn lại, nhập kho, xuất kho và cảnh báo hàng sắp hết.</CardDescription>
          </div>
          <Button variant="outline" onClick={loadData} disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Cập nhật
          </Button>
        </CardHeader>
        <CardContent>
          <Input placeholder="Tìm món trong kho..." value={keyword} onChange={(event) => setKeyword(event.target.value)} />

          {message && <div className="rounded-3xl bg-emerald/10 p-4 text-sm font-semibold text-emerald">{message}</div>}
          {danger && <div className="rounded-3xl bg-rose-100 p-4 text-sm font-semibold text-rose-700">{danger}</div>}

          <div className="overflow-hidden rounded-4xl border border-coffee-100 bg-white/70">
            <div className="grid grid-cols-[1.2fr_0.7fr_0.7fr_0.8fr_1.4fr] gap-3 bg-latte/80 px-4 py-3 text-sm font-bold text-coffee-700">
              <span>Món</span>
              <span>Tồn kho</span>
              <span>Đơn vị</span>
              <span>Trạng thái</span>
              <span>Thao tác</span>
            </div>

            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[1.2fr_0.7fr_0.7fr_0.8fr_1.4fr] items-center gap-3 border-t border-coffee-100 px-4 py-4 text-sm"
              >
                <div>
                  <p className="font-bold text-ink">{item.name}</p>
                  <p className="mt-1 text-xs text-coffee-500">{formatCurrency(item.price)}</p>
                </div>
                <p className="text-lg font-extrabold text-ink">{item.quantity}</p>
                <p className="text-coffee-600">{item.unit}</p>
                <span className={`inline-flex w-fit rounded-2xl px-3 py-1 text-xs font-bold ${getStockBadgeClass(item.stockStatus)}`}>
                  {stockLabels[item.stockStatus] || item.stockStatus}
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="success" onClick={() => handleStockChange(item, "import")}>
                    <ArrowDownCircle className="mr-1 h-4 w-4" /> Nhập
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleStockChange(item, "export")}>
                    <ArrowUpCircle className="mr-1 h-4 w-4" /> Xuất
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleSettings(item)}>
                    Cấu hình
                  </Button>
                </div>
              </div>
            ))}

            {!filteredItems.length && (
              <div className="p-8 text-center text-coffee-500">
                {loading ? "Đang tải kho..." : "Không tìm thấy món trong kho."}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lịch sử xuất nhập kho</CardTitle>
          <CardDescription>Hiển thị 100 giao dịch kho mới nhất, gồm nhập, xuất và bán hàng.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex flex-col gap-2 rounded-3xl border border-coffee-100 bg-white/70 p-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-bold text-ink">{transaction.itemName}</p>
                  <p className="mt-1 text-sm text-coffee-500">{transaction.note || "Không có ghi chú"}</p>
                </div>
                <div className="text-left md:text-right">
                  <p className="font-bold text-coffee-700">
                    {transactionLabels[transaction.type] || transaction.type}: {transaction.quantity}
                  </p>
                  <p className="mt-1 text-xs text-coffee-500">{formatDateTime(transaction.createdAt)}</p>
                </div>
              </div>
            ))}
            {!transactions.length && <div className="rounded-3xl bg-latte/60 p-6 text-center text-coffee-500">Chưa có giao dịch kho.</div>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
