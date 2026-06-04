import axios from "axios";

function resolveApiBaseUrl() {
  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

  if (configuredBaseUrl) {
    const normalizedBaseUrl = configuredBaseUrl.replace(/\/+$/, "");

    if (normalizedBaseUrl === "/api" || normalizedBaseUrl.endsWith("/api")) {
      return normalizedBaseUrl;
    }

    return `${normalizedBaseUrl}/api`;
  }

  return "/api";
}

export const API_BASE_URL = resolveApiBaseUrl();

export function resolveAssetUrl(path) {
  if (!path) {
    return "";
  }

  const value = String(path).trim();
  if (!value) {
    return "";
  }

  if (value.startsWith("http://") || value.startsWith("https://") || value.startsWith("data:")) {
    return value;
  }

  const configuredBackend = import.meta.env.VITE_API_BASE_URL?.trim();
  const proxyBackend = import.meta.env.VITE_PROXY_TARGET?.trim();
  const backendOrigin = (configuredBackend || proxyBackend || "http://127.0.0.1:8080")
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

  if (value.startsWith("/")) {
    return `${backendOrigin}${value}`;
  }

  return `${backendOrigin}/${value}`;
}


const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    return;
  }

  delete api.defaults.headers.common.Authorization;
}

export function extractApiError(error) {
  if (!error?.response) {
    return `Không kết nối được backend. API hiện tại: ${API_BASE_URL}. Hãy kiểm tra backend đang chạy ở cổng 8080 hoặc cấu hình proxy/env.`;
  }

  const details = error?.response?.data?.details;
  if (Array.isArray(details) && details.length > 0) {
    return details[0];
  }

  return (
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    error?.message ||
    "Đã có lỗi xảy ra"
  );
}

export const authApi = {
  login(payload) {
    return api.post("/auth/login", payload).then((response) => response.data);
  },
};

export const tableApi = {
  list() {
    return api.get("/tables").then((response) => response.data);
  },

  updateStatus(id, payload) {
    return api.put(`/tables/${id}/status`, payload).then((response) => response.data);
  },
};

export const menuApi = {
  list() {
    return api.get("/menu").then((response) => response.data);
  },

  create(payload) {
    // Khi có file ảnh, gửi trực tiếp multipart/form-data tới /api/menu.
    // Cách này tránh lỗi backend báo: Content-Type 'application/json' is not supported.
    if (payload?.imageFile) {
      const formData = new FormData();
      formData.append("name", payload.name);
      formData.append("price", String(payload.price));
      formData.append("category", payload.category);
      formData.append("status", payload.status || "AVAILABLE");
      formData.append("file", payload.imageFile);

      return api
        .post("/menu", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })
        .then((response) => response.data);
    }

    return api.post("/menu", payload).then((response) => response.data);
  },

  update(id, payload) {
    // Sửa món có chọn ảnh mới thì cũng gửi multipart/form-data.
    if (payload?.imageFile) {
      const formData = new FormData();
      if (payload.name !== undefined) formData.append("name", payload.name);
      if (payload.price !== undefined) formData.append("price", String(payload.price));
      if (payload.category !== undefined) formData.append("category", payload.category);
      if (payload.status !== undefined) formData.append("status", payload.status);
      formData.append("file", payload.imageFile);

      return api
        .put(`/menu/${id}`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        })
        .then((response) => response.data);
    }

    return api.put(`/menu/${id}`, payload).then((response) => response.data);
  },

  delete(id) {
    return api.delete(`/menu/${id}`).then((response) => response.data);
  },
};

export const uploadApi = {
  uploadImage(file) {
    const formData = new FormData();
    formData.append("file", file);

    // API upload ảnh phải gửi multipart/form-data.
    // Nếu dùng Content-Type mặc định application/json thì Spring Boot sẽ báo:
    // Content-Type 'application/json' is not supported.
    return api
      .post("/uploads/image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((response) => response.data);
  },
};

export const orderApi = {
  save(payload) {
    return api.post("/orders", payload).then((response) => response.data);
  },

  list(params = {}) {
    return api.get("/orders", { params }).then((response) => response.data);
  },

  get(id) {
    return api.get(`/orders/${id}`).then((response) => response.data);
  },

  confirm(id) {
    return api.put(`/orders/${id}/confirm`).then((response) => response.data);
  },
};

export const paymentApi = {
  create(payload) {
    return api.post("/payment", payload).then((response) => response.data);
  },
};


export const inventoryApi = {
  list() {
    return api.get("/inventory").then((response) => response.data);
  },

  transactions() {
    return api.get("/inventory/transactions").then((response) => response.data);
  },

  importStock(id, payload) {
    return api.post(`/inventory/${id}/import`, payload).then((response) => response.data);
  },

  exportStock(id, payload) {
    return api.post(`/inventory/${id}/export`, payload).then((response) => response.data);
  },

  updateSettings(id, payload) {
    return api.put(`/inventory/${id}/settings`, payload).then((response) => response.data);
  },
};

export const statisticsApi = {
  daily(date) {
    return api.get("/statistics/daily", { params: { date } }).then((response) => response.data);
  },
};

export default api;