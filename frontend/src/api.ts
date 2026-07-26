import type { Analysis, Claim, ClaimInput } from "./types";

/// <reference types="vite/client" />
const API_URL = (import.meta as any).env.VITE_API_URL || "/api";

async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    ...((options.headers as Record<string, string>) || {}),
  };
  
  // Don't override Content-Type if it's set to null (used for FormData)
  if (!("Content-Type" in headers) && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  
  if (res.status === 401) {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth_error"));
    throw new Error("Unauthorized");
  }
  
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP Error ${res.status}`);
  }
  return res.json();
}

export const api = {
  // Auth
  login: async (formData: FormData) => {
    // login needs form data, not json
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP Error ${res.status}`);
    }
    return res.json();
  },
  
  getMe: () => fetchWithAuth("/auth/me"),
  
  // Claims
  getClaims: () => fetchWithAuth("/claims"),
  getClaim: (id: number) => fetchWithAuth(`/claims/${id}`),
  createClaim: (data: any) =>
    fetchWithAuth("/claims", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  analyzeClaim: (id: number) =>
    fetchWithAuth(`/claims/${id}/analyze`, { method: "POST" }),
  updateClaimStatus: (id: number, status: string) =>
    fetchWithAuth(`/claims/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
    
  // Customers & Vehicles
  getCustomers: () => fetchWithAuth("/customers"),
  createCustomer: (data: any) =>
    fetchWithAuth("/customers", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getVehicles: () => fetchWithAuth("/vehicles"),
  createVehicle: (data: any) =>
    fetchWithAuth("/vehicles", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Analyses
  getAnalyses: (claimId: number) => fetchWithAuth(`/claims/${claimId}/analyses`),
  
  // Reports
  getReportsSummary: () => fetchWithAuth("/reports/summary"),
};
