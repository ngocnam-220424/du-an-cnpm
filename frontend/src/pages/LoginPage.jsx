import { Coffee } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useStore } from "@/store/useStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useStore((state) => state.login);
  const busy = useStore((state) => state.busy);
  const error = useStore((state) => state.error);

  const [email, setEmail] = useState("admin@cafepos.vn");
  const [password, setPassword] = useState("Cafe@123");

  async function handleSubmit(event) {
    event.preventDefault();
    await login(email, password);
    navigate("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 lg:p-8">
      <div className="grid w-full max-w-6xl gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-panel overflow-hidden bg-gradient-to-br from-coffee-900 via-coffee-800 to-sage p-8 text-white lg:p-10">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-4xl bg-white/10">
            <Coffee className="h-8 w-8" />
          </div>
          <p className="mt-8 text-sm uppercase tracking-[0.3em] text-white/60">Cafe POS</p>
          <h1 className="mt-4 max-w-lg text-4xl font-extrabold leading-tight lg:text-5xl">
            Hệ thống quản lý quán cafe gọn, nhanh và trực quan.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/75">
            Quản lý bàn, gọi món, thanh toán, QR và lịch sử đơn hàng trong một trải nghiệm
            đồng nhất cho nhân viên thu ngân hoặc phục vụ.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { title: "20 bàn", desc: "Theo dõi trạng thái theo thời gian thực." },
              { title: "JWT", desc: "Đăng nhập an toàn, lưu phiên làm việc." },
              { title: "Tablet UI", desc: "Thiết kế responsive cho quầy vận hành." },
            ].map((item) => (
              <div key={item.title} className="rounded-4xl bg-white/10 p-5">
                <p className="text-2xl font-bold">{item.title}</p>
                <p className="mt-2 text-sm text-white/70">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <Card className="flex items-center">
          <CardContent className="w-full p-8 lg:p-10">
            <div className="mb-8">
              <p className="text-sm uppercase tracking-[0.16em] text-coffee-500">Đăng nhập hệ thống</p>
              <h2 className="mt-2 text-3xl font-extrabold text-ink">Chào mừng trở lại</h2>
              <p className="mt-2 text-sm text-coffee-600">
                Tài khoản demo đã được điền sẵn để bạn chạy thử ngay.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-coffee-700">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@cafepos.vn"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-coffee-700">Mật khẩu</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Nhập mật khẩu"
                />
              </div>

              {error && (
                <div className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <Button className="w-full" size="lg" type="submit" disabled={busy}>
                {busy ? "Đang đăng nhập..." : "Đăng nhập vào POS"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
