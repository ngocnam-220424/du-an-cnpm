import QRCode from "react-qr-code";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/store/useStore";

export default function QRPage() {
  const tables = useStore((state) => state.tables);
  const fetchTables = useStore((state) => state.fetchTables);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <CardTitle>QR cho từng bàn</CardTitle>
          <CardDescription>
            Khách quét mã để mở trang menu riêng của bàn trên trình duyệt.
          </CardDescription>
        </div>
        <Button variant="outline" onClick={fetchTables}>
          Cập nhật danh sách QR
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {tables.map((table) => (
            <div key={table.id} className="rounded-4xl border border-coffee-100 bg-white/75 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-coffee-500">Mã bàn</p>
                  <p className="mt-1 text-2xl font-bold text-ink">{table.name}</p>
                </div>
              </div>

              <div className="mt-5 flex justify-center rounded-4xl bg-white p-5">
                <QRCode size={160} value={table.qrUrl} />
              </div>

              <div className="mt-4 rounded-3xl bg-latte/70 p-3 text-xs leading-6 text-coffee-600">
                {table.qrUrl}
              </div>

              <a
                className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-ink/90"
                href={table.qrUrl}
                rel="noreferrer"
                target="_blank"
              >
                Mở trang khách
              </a>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
