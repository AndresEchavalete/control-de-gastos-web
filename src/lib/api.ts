import type { BudgetDashboardResponse, Transaction, Category, PurchaseRequest, TransferRequest } from "./types";

export const API_URL = "http://localhost:8888";

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");
  
  const headers = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Algo salió mal");
  }

  return response.json();
}

export async function getDashboard(year?: number, month?: number): Promise<BudgetDashboardResponse> {
  const query = new URLSearchParams();
  if (year) query.append("anio", year.toString());
  if (month) query.append("mes", month.toString());
  
  return fetchApi(`/presupuestos/dashboard?${query.toString()}`);
}

export async function getTransactions(): Promise<Transaction[]> {
  return fetchApi("/movimientos");
}

export async function getCategories(): Promise<Category[]> {
  return fetchApi("/categorias");
}

export async function createCategory(data: Omit<Category, "id">): Promise<{ id: string }> {
  return fetchApi("/categorias", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateCategory(id: string, data: Partial<Omit<Category, "id">>): Promise<void> {
  return fetchApi(`/categorias/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function createPurchase(data: PurchaseRequest): Promise<void> {
  return fetchApi("/movimientos/compra-cuotas", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function createTransfer(data: TransferRequest): Promise<void> {
  return fetchApi("/movimientos/transferencia", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
