import { LoaderCircle } from "lucide-react";
import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { AppShell } from "@/components/AppShell";
import CustomerMenuPage from "@/pages/CustomerMenuPage";
import HistoryPage from "@/pages/HistoryPage";
import InventoryPage from "@/pages/InventoryPage";
import LoginPage from "@/pages/LoginPage";
import PaymentPage from "@/pages/PaymentPage";
import POSPage from "@/pages/POSPage";
import QRPage from "@/pages/QRPage";
import StatisticsPage from "@/pages/StatisticsPage";
import TableManagementPage from "@/pages/TableManagementPage";
import { useStore } from "@/store/useStore";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="glass-panel flex items-center gap-3 px-6 py-4 text-coffee-700">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Đang tải dữ liệu...
      </div>
    </div>
  );
}

function ProtectedRoutes() {
  const token = useStore((state) => state.token);

  if (!token) {
    return <Navigate to="/dang-nhap" replace />;
  }

  return <AppShell />;
}

export default function App() {
  const token = useStore((state) => state.token);
  const bootstrap = useStore((state) => state.bootstrap);
  const bootstrapped = useStore((state) => state.bootstrapped);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  if (!bootstrapped) {
    return <LoadingScreen />;
  }

  return (
    <Routes>
      <Route
        path="/dang-nhap"
        element={token ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route path="/khach/:tableName" element={<CustomerMenuPage />} />
      <Route element={<ProtectedRoutes />}>
        <Route path="/" element={<POSPage />} />
        <Route path="/table-management" element={<TableManagementPage />} />
        <Route path="/thanh-toan" element={<PaymentPage />} />
        <Route path="/lich-su" element={<HistoryPage />} />
        <Route path="/qr" element={<QRPage />} />
        <Route path="/kho" element={<InventoryPage />} />
        <Route path="/thong-ke" element={<StatisticsPage />} />
      </Route>
      <Route path="*" element={<Navigate to={token ? "/" : "/dang-nhap"} replace />} />
    </Routes>
  );
}
