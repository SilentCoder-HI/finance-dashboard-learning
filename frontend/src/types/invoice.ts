export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue' | 'Draft';

export interface Invoice {
  id: string;
  date: string;
  customer: string;
  amount: number;
  status: InvoiceStatus;
}

export type FetchCompanyInvoicesParams = {
  page?: number;
  limit?: number;
};