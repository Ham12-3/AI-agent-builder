const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

class ApiClient {
  private token: string | null = null;

  constructor() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("token");
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== "undefined") {
      if (token) localStorage.setItem("token", token);
      else localStorage.removeItem("token");
    }
  }

  getToken() {
    if (!this.token && typeof window !== "undefined") {
      this.token = localStorage.getItem("token");
    }
    return this.token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };
    const token = this.getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (res.status === 204) return undefined as T;

    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(error.detail || "API error");
    }

    return res.json();
  }

  // Auth
  async register(email: string, password: string, full_name: string) {
    const data = await this.request<{ access_token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, full_name }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async login(email: string, password: string) {
    const data = await this.request<{ access_token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    this.setToken(data.access_token);
    return data;
  }

  async me() {
    return this.request<any>("/auth/me");
  }

  // Projects
  async listProjects() {
    return this.request<any[]>("/projects");
  }

  async createProject(data: { name: string; description?: string; icon?: string; color?: string }) {
    return this.request<any>("/projects", { method: "POST", body: JSON.stringify(data) });
  }

  async getProject(id: string) {
    return this.request<any>(`/projects/${id}`);
  }

  async updateProject(id: string, data: any) {
    return this.request<any>(`/projects/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  }

  async deleteProject(id: string) {
    return this.request<void>(`/projects/${id}`, { method: "DELETE" });
  }

  // Workflows
  async listWorkflows(projectId: string) {
    return this.request<any[]>(`/projects/${projectId}/workflows`);
  }

  async createWorkflow(projectId: string, data: { name?: string } = {}) {
    return this.request<any>(`/projects/${projectId}/workflows`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getWorkflow(projectId: string, workflowId: string) {
    return this.request<any>(`/projects/${projectId}/workflows/${workflowId}`);
  }

  async saveWorkflow(projectId: string, workflowId: string, data: any) {
    return this.request<any>(`/projects/${projectId}/workflows/${workflowId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteWorkflow(projectId: string, workflowId: string) {
    return this.request<void>(`/projects/${projectId}/workflows/${workflowId}`, {
      method: "DELETE",
    });
  }

  // Executions
  async startExecution(projectId: string, workflowId: string, triggerData: any = {}) {
    return this.request<any>(
      `/projects/${projectId}/workflows/${workflowId}/executions`,
      { method: "POST", body: JSON.stringify({ trigger_data: triggerData }) }
    );
  }

  async listExecutions(projectId: string, workflowId: string) {
    return this.request<any[]>(`/projects/${projectId}/workflows/${workflowId}/executions`);
  }

  async getExecution(projectId: string, workflowId: string, executionId: string) {
    return this.request<any>(
      `/projects/${projectId}/workflows/${workflowId}/executions/${executionId}`
    );
  }

  logout() {
    this.setToken(null);
  }
}

export const api = new ApiClient();
