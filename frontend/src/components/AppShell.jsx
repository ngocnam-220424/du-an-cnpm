import { BarChart3, Coffee, History, LayoutGrid, LogOut, Package, QrCode, ReceiptText } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/useStore";

const menuItems = [
  { to: "/table-management", label: "Quản lý bàn", icon: LayoutGrid },
  { to: "/", label: "POS", icon: Coffee },
  { to: "/thanh-toan", label: "Thanh toán", icon: ReceiptText },
  { to: "/lich-su", label: "Lịch sử", icon: History },
  { to: "/qr", label: "QR bàn", icon: QrCode },
  { to: "/kho", label: "Quản lý kho", icon: Package },
  { to: "/thong-ke", label: "Thống kê", icon: BarChart3 },
];

export function AppShell() {
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);

  const todayLabel = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="h-screen overflow-hidden p-4 lg:p-5">
      <div className="mx-auto grid h-full max-w-[1600px] gap-5 xl:grid-cols-[272px_1fr]">
        <aside className="glass-panel flex h-full flex-col overflow-hidden bg-gradient-to-b from-coffee-900 via-coffee-800 to-sage p-5 text-white">
          <div className="mb-8">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white/15">
              <Coffee className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-extrabold">King&apos;s Coffee POS</h1>
            <p className="mt-2 text-sm text-white/70">
              Điều phối bàn, đơn hàng và trải nghiệm phục vụ mượt mà cho quán cafe.
            </p>
          </div>

          <nav className="space-y-3">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-semibold transition-all",
                      isActive ? "bg-white text-coffee-900" : "bg-white/10 text-white hover:bg-white/20"
                    )
                  }
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto rounded-3xl bg-white/10 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Phiên làm việc</p>
            <p className="mt-3 text-lg font-bold">{user?.name || "Nhân viên"}</p>
            <p className="mt-1 text-sm text-white/70">{user?.email}</p>
            <p className="mt-4 text-sm text-white/70">{todayLabel}</p>
          </div>

          <Button
            className="mt-5 w-full bg-white text-coffee-900 hover:bg-cream"
            onClick={() => {
              logout();
              navigate("/dang-nhap");
            }}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Đăng xuất
          </Button>
        </aside>

        <main className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-5 overflow-hidden">
          <header className="glass-panel flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-coffee-500">
                Hệ thống quản lý quán cafe
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-ink">Bảng điều khiển King&apos;s Coffee</h2>
            </div>
            
          </header>

          <div className="min-h-0 overflow-y-auto pr-1">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
