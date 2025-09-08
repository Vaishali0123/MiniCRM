import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  "https://mini-crm-backend-nine.vercel.app/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`🌐 ${config.method?.toUpperCase()} ${config.url}`);
    console.log("📦 Request data:", config.data);
    return config;
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(
      `✅ ${response.config.method?.toUpperCase()} ${response.config.url} - ${
        response.status
      }`
    );
    return response;
  },
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export interface APIContact {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  status: "New" | "In Progress" | "Negotiation" | "Won" | "Lost";
  tags?: string[];
  value?: number;
  lastContact?: string;
  notes?: Array<{
    id?: string;
    text: string;
    author: string;
    date: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface APITask {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: "low" | "medium" | "high";
  status: "pending" | "completed";
  contactId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface APIDashboardStats {
  totalContacts: number;
  activeLeads: number;
  pendingTasks: number;
  pipelineValue: number;
  statusDistribution: Record<string, { count: number; value: number }>;
}

// Contacts API
export const contactsAPI = {
  getAll: (params?: {
    status?: string;
    q?: string;
    page?: number;
    limit?: number;
  }) =>
    api.get<{
      success: boolean;
      data: APIContact[];
      pagination?: {
        currentPage: number;
        totalPages: number;
        totalContacts: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
    }>("/contacts", { params }),

  getById: (id: string) =>
    api.get<{
      success: boolean;
      data: APIContact;
    }>(`/contacts/${id}`),

  create: (contact: Omit<APIContact, "id" | "createdAt" | "updatedAt">) =>
    api.post<{
      success: boolean;
      data: APIContact;
      message: string;
    }>("/contacts", contact),

  update: (id: string, contact: Partial<APIContact>) =>
    api.put<{
      success: boolean;
      data: APIContact;
      message: string;
    }>(`/contacts/${id}`, contact),

  delete: (id: string) =>
    api.delete<{
      success: boolean;
      message: string;
      data: { id: string };
    }>(`/contacts/${id}`),
};

// Tasks API
export const tasksAPI = {
  getAll: (params?: {
    status?: string;
    priority?: string;
    contactId?: string;
    page?: number;
    limit?: number;
  }) =>
    api.get<{
      success: boolean;
      data: (APITask & {
        contactId?: { name: string; company: string; email: string };
      })[];
      pagination?: {
        currentPage: number;
        totalPages: number;
        totalTasks: number;
        hasNext: boolean;
        hasPrev: boolean;
      };
    }>("/tasks", { params }),

  create: (task: Omit<APITask, "id" | "createdAt" | "updatedAt">) =>
    api.post<{
      success: boolean;
      data: APITask;
      message: string;
    }>("/tasks", task),

  update: (id: string, task: Partial<APITask>) =>
    api.put<{
      success: boolean;
      data: APITask;
      message: string;
    }>(`/tasks/${id}`, task),

  delete: (id: string) =>
    api.delete<{
      success: boolean;
      message: string;
      data: { id: string };
    }>(`/tasks/${id}`),
};

// Stats API
export const statsAPI = {
  getDashboard: () =>
    api.get<{
      success: boolean;
      data: APIDashboardStats;
    }>("/stats/dashboard"),
};

export default api;
