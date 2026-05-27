import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token automatically
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      window.location.href = "/auth/login";
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────
export const authApi = {
  register: (data: { email: string; username: string; password: string; full_name?: string }) =>
    api.post("/api/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/api/auth/login", data),
  me: () => api.get("/api/auth/me"),
};

// ── Agents ───────────────────────────────────────────────────
export const agentsApi = {
  list: () => api.get("/api/agents/"),
  get: (id: string) => api.get(`/api/agents/${id}`),
  create: (data: any) => api.post("/api/agents/", data),
  update: (id: string, data: any) => api.put(`/api/agents/${id}`, data),
  delete: (id: string) => api.delete(`/api/agents/${id}`),
};

// ── Chat ─────────────────────────────────────────────────────
export const chatApi = {
  send: (data: { agent_id: string; message: string; conversation_id?: string }) =>
    api.post("/api/chat/", data),
  listConversations: () => api.get("/api/chat/conversations"),
  getConversation: (id: string) => api.get(`/api/chat/conversations/${id}`),
  deleteConversation: (id: string) => api.delete(`/api/chat/conversations/${id}`),
};

// ── Marketplace ──────────────────────────────────────────────
export const marketplaceApi = {
  list: (params?: { category?: string; search?: string }) =>
    api.get("/api/marketplace/", { params }),
  categories: () => api.get("/api/marketplace/categories"),
  clone: (id: string) => api.post(`/api/marketplace/${id}/clone`),
};
