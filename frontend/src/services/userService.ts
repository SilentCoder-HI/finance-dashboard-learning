import type { FetchCompanyInvoicesParams } from "../types/invoice";

export const fetchCompanyusers = async () => {
    try {
        const response = await fetch(`http://localhost:2000/api/users`, {
            method: "GET",
            credentials: "include",
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return data.data;
    }
    catch (e) {
        console.error("Error fetching users:", e);
    }
}

export const fetchCompanyInvoices = async ({
  page = 1,
  limit = 20,
}: FetchCompanyInvoicesParams = {}) => {
  const safePage = Math.max(1, page);
  const safeLimit = Math.max(1, limit);

  const query = new URLSearchParams({
    page: String(safePage),
    limit: String(safeLimit),
  });

  try {
    const response = await fetch(
      `http://localhost:2000/api/invoices?${query.toString()}`,
      {
        method: "GET",
        credentials: "include",
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (e) {
    console.error("Error fetching invoices:", e);
    throw e;
  }
};