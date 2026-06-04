import { create } from "zustand";

import {
  authApi,
  extractApiError,
  menuApi,
  orderApi,
  paymentApi,
  setAuthToken,
  tableApi,
} from "@/services/api";

import {
  getTableStatusMeta,
  isActiveTable,
  normalizeTableRecord,
  normalizeTableStatus,
  toBackendOrderStatus,
  toBackendTableStatus,
} from "@/lib/table-status";

const TOKEN_KEY = "cafe-pos-token";
const USER_KEY = "cafe-pos-user";

function readStoredUser() {
  const rawUser = localStorage.getItem(USER_KEY);
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser);
  } catch {
    return null;
  }
}

function buildBlankOrder(tableId = null, tableName = null) {
  return {
    id: null,
    tableId,
    tableName,
    status: "SERVING",
    uiStatus: "ordering",
    statusLabel: getTableStatusMeta("ordering").label,
    items: [],
    total: 0,
    itemCount: 0,
    createdAt: null,
    payment: null,
    paymentMethod: null,
    paymentCreatedAt: null,
  };
}

function normalizePayment(payment, fallbackMethod, fallbackCreatedAt) {
  if (!payment && !fallbackMethod && !fallbackCreatedAt) {
    return null;
  }

  return {
    method: payment?.method ?? fallbackMethod ?? "",
    amount: Number(payment?.amount ?? 0),
    cashReceived: Number(payment?.cashReceived ?? payment?.receivedAmount ?? payment?.amount ?? 0),
    changeAmount: Number(payment?.changeAmount ?? 0),
    createdAt: payment?.createdAt ?? fallbackCreatedAt ?? null,
  };
}

function normalizeOrder(order) {
  const items = (order?.items || []).map((item) => ({
    id: item.id || null,
    menuItemId: item.menuItemId,
    name: item.name,
    image: item.image,
    quantity: Number(item.quantity),
    price: Number(item.price),
    lineTotal: Number(item.lineTotal),
  }));

  const uiStatus = normalizeTableStatus(order?.status);
  const payment = normalizePayment(order?.payment, order?.paymentMethod, order?.paymentCreatedAt);

  return {
    id: order?.id ?? null,
    tableId: order?.tableId ?? null,
    tableName: order?.tableName ?? null,
    status: order?.status ?? "SERVING",
    uiStatus,
    statusLabel: order?.statusLabel ?? getTableStatusMeta(uiStatus).label,
    items,
    total: Number(order?.total ?? 0),
    itemCount: Number(order?.itemCount ?? items.reduce((sum, item) => sum + item.quantity, 0)),
    createdAt: order?.createdAt ?? null,
    payment,
    paymentMethod: payment?.method ?? order?.paymentMethod ?? null,
    paymentCreatedAt: payment?.createdAt ?? order?.paymentCreatedAt ?? null,
  };
}

function calculateTotal(items) {
  return items.reduce((total, item) => total + Number(item.price) * Number(item.quantity), 0);
}

function buildBlankCart(tableId = null, tableName = null) {
  return {
    tableId,
    tableName,
    items: [],
    totalAmount: 0,
    totalQuantity: 0,
  };
}

function normalizeCart(tableId, tableName, items) {
  const normalizedItems = items.map((item) => ({
    menuItemId: item.menuItemId,
    name: item.name,
    image: item.image,
    price: Number(item.price),
    quantity: Number(item.quantity),
    lineTotal: Number(item.price) * Number(item.quantity),
  }));

  return {
    tableId,
    tableName,
    items: normalizedItems,
    totalAmount: normalizedItems.reduce((total, item) => total + item.lineTotal, 0),
    totalQuantity: normalizedItems.reduce((total, item) => total + item.quantity, 0),
  };
}

function syncOrderSnapshot(state, tableId) {
  const table = state.tables.find((item) => item.id === tableId);
  return buildBlankOrder(tableId, table?.name || null);
}

const token = localStorage.getItem(TOKEN_KEY) || "";

if (token) {
  setAuthToken(token);
}

export const useStore = create((set, get) => ({
  token,
  user: readStoredUser(),
  tables: [],
  menuItems: [],
  history: [],
  tableFilter: "all",
  selectedTableId: null,
  currentOrder: buildBlankOrder(),
  customerCart: buildBlankCart(),
  historyDate: new Date().toISOString().slice(0, 10),
  bootstrapped: false,
  busy: false,
  error: "",

  bootstrap: async () => {
    if (!get().token) {
      set({ bootstrapped: true });
      return;
    }

    try {
      await Promise.all([get().fetchTables(), get().fetchMenuItems()]);
    } finally {
      set({ bootstrapped: true });
    }
  },

  setError: (error) => set({ error }),

  clearError: () => set({ error: "" }),

  setTableFilter: (tableFilter) => set({ tableFilter }),

  login: async (email, password) => {
    try {
      set({ busy: true, error: "" });

      const response = await authApi.login({ email, password });

      localStorage.setItem(TOKEN_KEY, response.token);
      localStorage.setItem(
        USER_KEY,
        JSON.stringify({
          name: response.name,
          email: response.email,
          role: response.role,
        })
      );

      setAuthToken(response.token);

      set({
        token: response.token,
        user: {
          name: response.name,
          email: response.email,
          role: response.role,
        },
      });

      await Promise.all([get().fetchTables(), get().fetchMenuItems()]);

      return response;
    } catch (error) {
      const message = extractApiError(error);
      set({ error: message });
      throw new Error(message);
    } finally {
      set({ busy: false });
    }
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setAuthToken(null);

    set({
      token: "",
      user: null,
      tables: [],
      menuItems: [],
      history: [],
      tableFilter: "all",
      selectedTableId: null,
      currentOrder: buildBlankOrder(),
      customerCart: buildBlankCart(),
      error: "",
      bootstrapped: true,
    });
  },

  fetchTables: async () => {
    const tables = (await tableApi.list()).map(normalizeTableRecord);
    set({ tables });
    return tables;
  },

  fetchMenuItems: async () => {
    const menuItems = await menuApi.list();
    set({ menuItems });
    return menuItems;
  },

  selectTable: async (tableId) => {
    const state = get();
    const table = state.tables.find((item) => item.id === tableId);

    set({
      selectedTableId: tableId,
      currentOrder: buildBlankOrder(tableId, table?.name || null),
      error: "",
    });

    if (!table?.activeOrderId) {
      return null;
    }

    const response = await orderApi.get(table.activeOrderId);
    set({ currentOrder: normalizeOrder(response) });

    return response;
  },

  addItem: (menuItem) => {
    if (menuItem.status !== "AVAILABLE") return;

    const state = get();

    if (!state.selectedTableId) {
      set({ error: "Vui lòng chọn bàn trước khi thêm món" });
      return;
    }

    const currentOrder =
      state.currentOrder.tableId === state.selectedTableId
        ? state.currentOrder
        : syncOrderSnapshot(state, state.selectedTableId);

    const existingItem = currentOrder.items.find((item) => item.menuItemId === menuItem.id);

    const nextItems = existingItem
      ? currentOrder.items.map((item) =>
          item.menuItemId === menuItem.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                lineTotal: (item.quantity + 1) * Number(item.price),
              }
            : item
        )
      : [
          ...currentOrder.items,
          {
            id: null,
            menuItemId: menuItem.id,
            name: menuItem.name,
            image: menuItem.image,
            quantity: 1,
            price: Number(menuItem.price),
            lineTotal: Number(menuItem.price),
          },
        ];

    set({
      currentOrder: {
        ...currentOrder,
        items: nextItems,
        total: calculateTotal(nextItems),
      },
      error: "",
    });
  },

  increaseItem: (menuItemId) => {
    const { currentOrder } = get();

    const nextItems = currentOrder.items.map((item) =>
      item.menuItemId === menuItemId
        ? {
            ...item,
            quantity: item.quantity + 1,
            lineTotal: (item.quantity + 1) * Number(item.price),
          }
        : item
    );

    set({
      currentOrder: {
        ...currentOrder,
        items: nextItems,
        total: calculateTotal(nextItems),
      },
    });
  },

  decreaseItem: (menuItemId) => {
    const { currentOrder } = get();

    const nextItems = currentOrder.items
      .map((item) =>
        item.menuItemId === menuItemId
          ? {
              ...item,
              quantity: item.quantity - 1,
              lineTotal: (item.quantity - 1) * Number(item.price),
            }
          : item
      )
      .filter((item) => item.quantity > 0);

    set({
      currentOrder: {
        ...currentOrder,
        items: nextItems,
        total: calculateTotal(nextItems),
      },
    });
  },

  removeItem: (menuItemId) => {
    const { currentOrder } = get();

    const nextItems = currentOrder.items.filter((item) => item.menuItemId !== menuItemId);

    set({
      currentOrder: {
        ...currentOrder,
        items: nextItems,
        total: calculateTotal(nextItems),
      },
    });
  },

  saveCurrentOrder: async () => {
    const { currentOrder, selectedTableId } = get();
    const tableId = currentOrder.tableId || selectedTableId;

    if (!tableId) {
      throw new Error("Chưa chọn bàn");
    }

    if (!currentOrder.items.length) {
      throw new Error("Đơn hàng phải có ít nhất 1 món");
    }

    const response = await orderApi.save({
      orderId: currentOrder.id || null,
      tableId,
      status: toBackendOrderStatus(currentOrder.status),
      items: currentOrder.items.map((item) => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
      })),
    });

    await get().fetchTables();

    set({
      currentOrder: normalizeOrder(response),
      error: "",
    });

    return response;
  },

  updateTableStatus: async (tableId, status) => {
    const backendStatus = toBackendTableStatus(status);
    const response = normalizeTableRecord(
      await tableApi.updateStatus(tableId, { status: backendStatus })
    );

    await get().fetchTables();

    set((state) => ({
      currentOrder:
        state.currentOrder.tableId === tableId
          ? {
              ...state.currentOrder,
              status:
                backendStatus === "PAYMENT_REQUESTED"
                  ? "PAYMENT_REQUESTED"
                  : backendStatus === "CONFIRMED"
                    ? "CONFIRMED"
                    : state.currentOrder.status,
              uiStatus: response.uiStatus,
              statusLabel: response.statusLabel,
            }
          : state.currentOrder,
    }));

    return response;
  },

  confirmOrder: async (orderId) => {
    const response = normalizeOrder(await orderApi.confirm(orderId));

    set((state) => ({
      tables: state.tables.map((table) =>
        table.id === response.tableId
          ? normalizeTableRecord({
              ...table,
              status: response.status,
              uiStatus: response.status,
              statusLabel: response.statusLabel,
            })
          : table
      ),
      currentOrder:
        state.currentOrder.id === response.id || state.currentOrder.tableId === response.tableId
          ? response
          : state.currentOrder,
      error: "",
    }));

    await Promise.allSettled([get().fetchTables(), get().fetchHistory(get().historyDate)]);

    return response;
  },

  loadPaymentOrder: async (tableId) => {
    if (!tableId) {
      throw new Error("Chưa chọn bàn để thanh toán");
    }

    const orders = await orderApi.list({
      tableId,
      activeOnly: true,
    });

    if (!orders.length) {
      throw new Error("Bàn này chưa có đơn mở");
    }

    const order = normalizeOrder(orders[0]);

    set({
      selectedTableId: tableId,
      currentOrder: order,
    });

    return order;
  },

  completePayment: async ({ orderId, method, receivedAmount }) => {
    const response = await paymentApi.create({
      orderId,
      method,
      receivedAmount:
        receivedAmount === "" || receivedAmount === null || receivedAmount === undefined
          ? null
          : Number(receivedAmount),
    });

    await Promise.allSettled([get().fetchTables(), get().fetchHistory(get().historyDate)]);

    set((state) => ({
      currentOrder: syncOrderSnapshot(state, state.selectedTableId),
      error: "",
    }));

    return response;
  },

  fetchHistory: async (date = get().historyDate) => {
    const history = (await orderApi.list(date ? { date } : {})).map(normalizeOrder);

    set({
      historyDate: date,
      history,
    });

    return history;
  },

  fetchOrderDetail: async (orderId) => {
    return normalizeOrder(await orderApi.get(orderId));
  },

  createMenuItem: async (payload) => {
    const createdItem = await menuApi.create(payload);

    set((state) => ({
      menuItems: [...state.menuItems, createdItem].sort((a, b) =>
        `${a.category}-${a.name}`.localeCompare(`${b.category}-${b.name}`)
      ),
      error: "",
    }));

    return createdItem;
  },

  updateMenuItem: async (id, payload) => {
    const updatedItem = await menuApi.update(id, payload);

    set((state) => ({
      menuItems: state.menuItems.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      ),
      error: "",
    }));

    return updatedItem;
  },

  deleteMenuItem: async (id) => {
    await menuApi.delete(id);

    set((state) => ({
      menuItems: state.menuItems.filter((item) => item.id !== id),
      error: "",
    }));
  },

  toggleMenuStatus: async (menuItem) => {
    const nextStatus = menuItem.status === "AVAILABLE" ? "OUT_OF_STOCK" : "AVAILABLE";
    const updatedItem = await menuApi.update(menuItem.id, {
      status: nextStatus,
    });

    set((state) => ({
      menuItems: state.menuItems.map((item) =>
        item.id === updatedItem.id ? updatedItem : item
      ),
      error: "",
    }));

    return updatedItem;
  },

  syncCustomerCartTable: (table) => {
    const currentCart = get().customerCart;

    if (!table) {
      set({ customerCart: buildBlankCart() });
      return;
    }

    if (currentCart.tableId && currentCart.tableId !== table.id) {
      set({ customerCart: buildBlankCart(table.id, table.name) });
      return;
    }

    set({
      customerCart: {
        ...currentCart,
        tableId: table.id,
        tableName: table.name,
      },
    });
  },

  addCustomerItem: (menuItem, table) => {
    if (menuItem.status !== "AVAILABLE") return;

    const cart = get().customerCart;
    const baseCart =
      cart.tableId && cart.tableId !== table.id ? buildBlankCart(table.id, table.name) : cart;

    const existingItem = baseCart.items.find((item) => item.menuItemId === menuItem.id);

    const nextItems = existingItem
      ? baseCart.items.map((item) =>
          item.menuItemId === menuItem.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        )
      : [
          ...baseCart.items,
          {
            menuItemId: menuItem.id,
            name: menuItem.name,
            image: menuItem.image,
            price: Number(menuItem.price),
            quantity: 1,
          },
        ];

    set({
      customerCart: normalizeCart(table.id, table.name, nextItems),
    });
  },

  updateCustomerItemQuantity: (menuItemId, delta) => {
    const cart = get().customerCart;

    const nextItems = cart.items
      .map((item) =>
        item.menuItemId === menuItemId
          ? {
              ...item,
              quantity: item.quantity + delta,
            }
          : item
      )
      .filter((item) => item.quantity > 0);

    set({
      customerCart: normalizeCart(cart.tableId, cart.tableName, nextItems),
    });
  },

  clearCustomerCart: () => {
    const { tableId, tableName } = get().customerCart;

    set({
      customerCart: buildBlankCart(tableId, tableName),
    });
  },

  submitCustomerOrder: async (table) => {
    const cart = get().customerCart;

    if (!table?.id) {
      throw new Error("Không tìm thấy bàn để gửi gọi món");
    }

    if (!cart.items.length) {
      throw new Error("Vui lòng chọn món trước khi gửi");
    }

    let mergedItems = cart.items.map((item) => ({
      menuItemId: item.menuItemId,
      quantity: item.quantity,
    }));

    let orderId = null;
    let backendStatus = "SERVING";

    if (table.activeOrderId) {
      const existingOrder = await orderApi.get(table.activeOrderId);
      orderId = existingOrder.id;
      backendStatus = toBackendOrderStatus(existingOrder.status);

      const quantityMap = new Map();

      existingOrder.items.forEach((item) => {
        quantityMap.set(
          item.menuItemId,
          (quantityMap.get(item.menuItemId) || 0) + Number(item.quantity)
        );
      });

      cart.items.forEach((item) => {
        quantityMap.set(
          item.menuItemId,
          (quantityMap.get(item.menuItemId) || 0) + Number(item.quantity)
        );
      });

      mergedItems = Array.from(quantityMap.entries()).map(([menuItemId, quantity]) => ({
        menuItemId,
        quantity,
      }));
    } else if (!isActiveTable(table.status)) {
      backendStatus = "SERVING";
    }

    const response = await orderApi.save({
      orderId,
      tableId: table.id,
      status: backendStatus,
      items: mergedItems,
    });

    await get().fetchTables();

    set({
      customerCart: buildBlankCart(table.id, table.name),
    });

    return normalizeOrder(response);
  },

  requestCustomerPayment: async (tableId) => {
    const response = await get().updateTableStatus(tableId, "payment");
    return response;
  },
}));