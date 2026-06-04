import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import MenuGrid from "@/components/MenuGrid";
import OrderPanel from "@/components/OrderPanel";
import TableGrid from "@/components/TableGrid";
import { extractApiError } from "@/services/api";
import { useStore } from "@/store/useStore";

export default function POSPage() {
  const navigate = useNavigate();

  const tables = useStore((state) => state.tables);
  const menuItems = useStore((state) => state.menuItems);
  const selectedTableId = useStore((state) => state.selectedTableId);
  const currentOrder = useStore((state) => state.currentOrder);

  const fetchTables = useStore((state) => state.fetchTables);
  const fetchMenuItems = useStore((state) => state.fetchMenuItems);
  const selectTable = useStore((state) => state.selectTable);

  const addItem = useStore((state) => state.addItem);
  const increaseItem = useStore((state) => state.increaseItem);
  const decreaseItem = useStore((state) => state.decreaseItem);
  const removeItem = useStore((state) => state.removeItem);

  const saveCurrentOrder = useStore((state) => state.saveCurrentOrder);
  const confirmOrder = useStore((state) => state.confirmOrder);
  const updateTableStatus = useStore((state) => state.updateTableStatus);

  const toggleMenuStatus = useStore((state) => state.toggleMenuStatus);
  const createMenuItem = useStore((state) => state.createMenuItem);
  const updateMenuItem = useStore((state) => state.updateMenuItem);
  const deleteMenuItem = useStore((state) => state.deleteMenuItem);

  const [notice, setNotice] = useState("");
  const [danger, setDanger] = useState("");

  const selectedTable = useMemo(
    () => tables.find((table) => table.id === selectedTableId) || null,
    [selectedTableId, tables]
  );

  useEffect(() => {
    if (!tables.length) {
      fetchTables().catch(() => undefined);
    }

    if (!menuItems.length) {
      fetchMenuItems().catch(() => undefined);
    }
  }, [fetchMenuItems, fetchTables, menuItems.length, tables.length]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      fetchTables().catch(() => undefined);
    }, 8000);

    return () => window.clearInterval(intervalId);
  }, [fetchTables]);

  async function handleSelectTable(tableId) {
    try {
      setDanger("");
      setNotice("");
      await selectTable(tableId);
    } catch (error) {
      setDanger(extractApiError(error));
    }
  }

  async function handleSave() {
    try {
      const order = await saveCurrentOrder();
      await selectTable(order.tableId);
      setNotice("Đơn hàng đã được lưu.");
      setDanger("");
    } catch (error) {
      setDanger(extractApiError(error));
    }
  }

  async function handleConfirm() {
    try {
      const savedOrder = await saveCurrentOrder();
      const confirmedOrder = await confirmOrder(savedOrder.id);
      await selectTable(confirmedOrder.tableId);
      setNotice("Đơn hàng đã được xác nhận.");
      setDanger("");
    } catch (error) {
      setDanger(extractApiError(error));
    }
  }

  async function handleRequestPayment() {
    try {
      const order = await saveCurrentOrder();
      await updateTableStatus(order.tableId, "payment");
      await selectTable(order.tableId);
      setNotice("Bàn đã chuyển sang trạng thái yêu cầu thanh toán.");
      setDanger("");
    } catch (error) {
      setDanger(extractApiError(error));
    }
  }

  async function handleToggleMenuStatus(item) {
    try {
      await toggleMenuStatus(item);
      setNotice(`Đã cập nhật trạng thái món ${item.name}.`);
      setDanger("");
    } catch (error) {
      setDanger(extractApiError(error));
    }
  }

  async function handleCreateMenuItem(payload) {
    try {
      const createdItem = await createMenuItem(payload);
      setNotice(`Đã thêm món ${createdItem.name}.`);
      setDanger("");
      return createdItem;
    } catch (error) {
      const message = extractApiError(error);
      setDanger(message);
      throw error;
    }
  }

  async function handleUpdateMenuItem(id, payload) {
    try {
      const updatedItem = await updateMenuItem(id, payload);
      setNotice(`Đã sửa món ${updatedItem.name}.`);
      setDanger("");
      return updatedItem;
    } catch (error) {
      const message = extractApiError(error);
      setDanger(message);
      throw error;
    }
  }

  async function handleDeleteMenuItem(id) {
    try {
      await deleteMenuItem(id);
      setNotice("Đã xóa món.");
      setDanger("");
    } catch (error) {
      const message = extractApiError(error);
      setDanger(message);
      throw error;
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
      {(notice || danger) && (
        <div
          className={`glass-panel flex items-center gap-3 px-5 py-4 text-sm ${
            danger ? "border-rose-200 text-rose-700" : "border-emerald/20 text-emerald"
          }`}
        >
          {danger ? <AlertCircle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
          <span>{danger || notice}</span>
        </div>
      )}

      <div className="grid min-h-0 flex-1 gap-4 overflow-hidden xl:grid-cols-[1.08fr_0.82fr_1fr]">
        <TableGrid
          tables={tables}
          selectedTableId={selectedTableId}
          onSelect={handleSelectTable}
          onRefresh={fetchTables}
        />

        <OrderPanel
          table={selectedTable}
          order={currentOrder}
          onIncrease={increaseItem}
          onDecrease={decreaseItem}
          onRemove={removeItem}
          onSave={handleSave}
          onConfirm={handleConfirm}
          onRequestPayment={handleRequestPayment}
          onGoPayment={() =>
            selectedTable
              ? navigate(`/thanh-toan?tableId=${selectedTable.id}`)
              : setDanger("Vui lòng chọn bàn")
          }
        />

        <MenuGrid
          items={menuItems}
          onAdd={(item) => {
            if (!selectedTableId) {
              setDanger("Vui lòng chọn bàn trước khi thêm món.");
              setNotice("");
              return;
            }

            addItem(item);
            setDanger("");
          }}
          onToggleStatus={handleToggleMenuStatus}
          onCreateMenuItem={handleCreateMenuItem}
          onUpdateMenuItem={handleUpdateMenuItem}
          onDeleteMenuItem={handleDeleteMenuItem}
        />
      </div>
    </div>
  );
}