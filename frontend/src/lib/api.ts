const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || "Request failed");
  }
  return res.json();
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (data: { email: string; password: string; name: string; team: string }) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),

  // Agents
  getAgents: () => request<any[]>("/api/agents"),
  getAgent: (id: string) => request<any>(`/api/agents/${id}`),
  createAgent: (data: any) =>
    request("/api/agents", { method: "POST", body: JSON.stringify(data) }),
  updateAgent: (id: string, data: any) =>
    request(`/api/agents/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteAgent: (id: string) =>
    request(`/api/agents/${id}`, { method: "DELETE" }),
  getMyAgent: () => request<any>("/api/agents/me"),

  // Knowledge
  uploadKnowledge: async (agentId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_BASE}/api/knowledge/${agentId}/upload`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  },
  getKnowledge: (agentId: string) =>
    request<any[]>(`/api/knowledge/${agentId}`),
  deleteKnowledge: (agentId: string, docId: string) =>
    request(`/api/knowledge/${agentId}/${docId}`, { method: "DELETE" }),

  // Query
  queryAgent: (agentId: string, query: string) =>
    request<any>("/api/query/agent", {
      method: "POST",
      body: JSON.stringify({ agent_id: agentId, query }),
    }),
  querySwarm: (query: string, agentIds?: string[]) =>
    request<any>("/api/query/swarm", {
      method: "POST",
      body: JSON.stringify({ query, agent_ids: agentIds }),
    }),

  // Canvas
  getCanvasState: (id?: string) =>
    request<any>(`/api/canvas${id ? `/${id}` : ""}`),
  saveCanvasState: (data: any) =>
    request("/api/canvas", { method: "POST", body: JSON.stringify(data) }),

  // Connections
  createConnection: (data: any) =>
    request("/api/canvas/connections", { method: "POST", body: JSON.stringify(data) }),
  deleteConnection: (id: string) =>
    request(`/api/canvas/connections/${id}`, { method: "DELETE" }),

  // Dashboard
  getMetrics: () => request<any>("/api/agents/metrics"),
  getActivity: () => request<any[]>("/api/agents/activity"),

  // Admin
  getAuditLog: () => request<any[]>("/api/admin/audit"),
  getUsers: () => request<any[]>("/api/admin/users"),
  updateUserRole: (userId: string, role: string) =>
    request(`/api/admin/users/${userId}/role`, {
      method: "PUT",
      body: JSON.stringify({ role }),
    }),
};
