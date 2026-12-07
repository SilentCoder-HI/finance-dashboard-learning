const API = import.meta.env.VITE_API_URL ?? "http://localhost:2000";

interface HandleInvoiceProps {
  action?: "update" | "status" | "payment" | "delete";
  method?: "GET" | "POST" | "PUT" | "DELETE";
  id: string;
  companyId: string;
  customerId: string;
  description?: string;
  amount?: number;
  paidAmount?: number;
  status?: string;
  issueDate?: string;
  dueDate?: string;
  paidDate?: string | null;
}

async function request<T = unknown>(path: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));

  if (!res.ok) throw new Error(json.message ?? `Request failed (${res.status})`);
  return json as T;
}

export const handleInvoice = async ({
  action = "update",
  method = "PUT",
  id,
  companyId,
  customerId,
  description,
  amount,
  paidAmount,
  status,
  issueDate,
  dueDate,
  paidDate,
}: HandleInvoiceProps) => {
  if (!id) throw new Error("Invoice id is required");
  console.log(action,method)

  switch (action) {
    case "status":
      return request(`/api/invoices/${id}/status`, method, { id, status });
    case "payment":
      return request(`/api/invoices/${id}/payment`, method, { id, paidAmount, paidDate, });
    case "delete":
      return request(`/api/invoices/${id}`, method);
    case "update":
      return request(`/api/invoices/${id}/update`, method, { id, paidDate, status });

    default: {
      const results: unknown[] = [];

      results.push(
        await request(`/api/invoices/`, method, {
          id,
          companyId,
          customerId,
          description,
          amount,
          paidAmount,
          status,
          issueDate,
          dueDate,
          paidDate,
        })
      );

      return results;
    }
  }
};