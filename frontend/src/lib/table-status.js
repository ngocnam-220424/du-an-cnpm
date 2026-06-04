export const STATUS_STYLE = {
  empty: {
    key: "empty",
    label: "Trống",
    summaryLabel: "Bàn trống",
    badgeClass: "border border-slate-200 bg-slate-100 text-slate-700",
    summaryCardClass: "border-slate-200 bg-slate-50 text-slate-700",
    summaryIconClass: "bg-slate-200 text-slate-700",
    tableCardClass: "border-slate-200 bg-slate-50/80 hover:border-slate-300",
    tableAccentClass: "bg-slate-500",
  },
  ordering: {
    key: "ordering",
    label: "Đang phục vụ",
    summaryLabel: "Bàn đang dùng",
    badgeClass: "border border-amber-200 bg-amber-100 text-amber-800",
    summaryCardClass: "border-amber-200 bg-amber-50 text-amber-800",
    summaryIconClass: "bg-amber-200 text-amber-800",
    tableCardClass: "border-amber-200 bg-amber-50/90 hover:border-amber-300",
    tableAccentClass: "bg-amber-500",
  },
  confirmed: {
    key: "confirmed",
    label: "Đã xác nhận",
    summaryLabel: "Bàn đã xác nhận",
    badgeClass: "border border-green-200 bg-green-100 text-green-800",
    summaryCardClass: "border-green-200 bg-green-50 text-green-800",
    summaryIconClass: "bg-green-200 text-green-800",
    tableCardClass: "border-green-200 bg-green-50/90 hover:border-green-300",
    tableAccentClass: "bg-green-500",
  },
  payment: {
    key: "payment",
    label: "Yêu cầu thanh toán",
    summaryLabel: "Bàn chờ thanh toán",
    badgeClass: "border border-rose-200 bg-rose-100 text-rose-800",
    summaryCardClass: "border-rose-200 bg-rose-50 text-rose-800",
    summaryIconClass: "bg-rose-200 text-rose-800",
    tableCardClass: "border-rose-200 bg-rose-50/90 hover:border-rose-300",
    tableAccentClass: "bg-rose-500",
  },
};

const TABLE_STATUS_SET = new Set([
  "empty",
  "ordering",
  "confirmed",
  "payment",
  "EMPTY",
  "SERVING",
  "CONFIRMED",
  "PAYMENT_REQUESTED",
]);

export function normalizeTableStatus(status) {
  const value = String(status || "").trim().toLowerCase();

  switch (value) {
    case "serving":
    case "ordering":
      return "ordering";
    case "confirmed":
      return "confirmed";
    case "payment_requested":
    case "payment":
      return "payment";
    case "empty":
    case "paid":
    default:
      return "empty";
  }
}

export function isTableStatus(status) {
  return TABLE_STATUS_SET.has(String(status || ""));
}

export function getTableStatusMeta(status) {
  return STATUS_STYLE[normalizeTableStatus(status)];
}

export function toBackendTableStatus(status) {
  switch (normalizeTableStatus(status)) {
    case "ordering":
      return "SERVING";
    case "confirmed":
      return "CONFIRMED";
    case "payment":
      return "PAYMENT_REQUESTED";
    case "empty":
    default:
      return "EMPTY";
  }
}

export function toBackendOrderStatus(status) {
  const normalized = String(status || "").trim().toUpperCase();
  if (["SERVING", "CONFIRMED", "PAYMENT_REQUESTED", "PAID"].includes(normalized)) {
    return normalized;
  }

  switch (normalizeTableStatus(status)) {
    case "confirmed":
      return "CONFIRMED";
    case "payment":
      return "PAYMENT_REQUESTED";
    case "ordering":
    case "empty":
    default:
      return "SERVING";
  }
}

export function normalizeTableRecord(table) {
  const uiStatus = normalizeTableStatus(table?.uiStatus || table?.status);
  const statusStyle = getTableStatusMeta(uiStatus);
  const totalAmount = Number(table?.totalAmount ?? table?.total ?? 0);

  return {
    ...table,
    uiStatus,
    statusLabel: statusStyle.label,
    total: totalAmount,
    totalAmount,
    itemCount: Number(table?.itemCount ?? 0),
  };
}

export function matchesTableFilter(table, filter) {
  if (!filter || filter === "all") {
    return true;
  }

  return normalizeTableStatus(table?.uiStatus || table?.status) === filter;
}

export function isActiveTable(status) {
  return normalizeTableStatus(status) !== "empty";
}
