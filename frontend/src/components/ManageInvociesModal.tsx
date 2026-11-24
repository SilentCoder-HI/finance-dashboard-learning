import { useEffect, useMemo, useState } from "react";
import type { Invoice } from "../types/index";
import { handleInvoice } from "../lib/invoices";

type Props = {
  invoice: Invoice;
  onClose: () => void;
  onSaved?: () => void;
};

type InvoiceStatus = Invoice["status"];

const STATUS_OPTIONS: { label: string; value: InvoiceStatus }[] = [
  { label: "Draft", value: "draft" as InvoiceStatus },
  { label: "Pending", value: "pending" as InvoiceStatus },
  { label: "Paid", value: "paid" as InvoiceStatus },
  { label: "Overdue", value: "overdue" as InvoiceStatus },
  { label: "Cancelled", value: "cancelled" as InvoiceStatus },
];

const STATUS_THEME: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700",
  pending: "bg-blue-100 text-blue-700",
  paid: "bg-green-100 text-green-700",
  overdue: "bg-red-100 text-red-700",
  cancelled: "bg-amber-100 text-amber-700",
};

const toMajor = (minor: number) => Math.round(minor) / 100;
const toMinor = (major: number) => Math.round((Number.isFinite(major) ? major : 0) * 100);
const money = (minor: number) =>
  (minor / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const todayISO = () => new Date().toISOString().slice(0, 10);
const asDate = (value: string | null) => (value ? value.slice(0, 10) : "");

export default function ManageInvoicesModal({ invoice, onClose, onSaved }: Props) {
  const original = useMemo(
    () => ({
      description: invoice.description ?? "",
      amount: invoice.amount,
      paidAmount: invoice.paidAmount,
      status: invoice.status,
      issueDate: asDate(invoice.issueDate),
      dueDate: asDate(invoice.dueDate),
      paidDate: asDate(invoice.paidDate),
    }),
    [invoice]
  );

  const [description, setDescription] = useState(original.description);
  const [amount, setAmount] = useState(toMajor(original.amount));
  const [paidAmount, setPaidAmount] = useState(toMajor(original.paidAmount));
  const [status, setStatus] = useState<InvoiceStatus>(original.status);
  const [issueDate, setIssueDate] = useState(original.issueDate);
  const [dueDate, setDueDate] = useState(original.dueDate);
  const [paidDate, setPaidDate] = useState(original.paidDate);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const amountMinor = toMinor(amount);
  const paidMinor = toMinor(paidAmount);
  const balanceMinor = amountMinor - paidMinor;
  const effectivePaidDate = status === "paid" ? paidDate : "";

  const dirty =
    description.trim() !== original.description.trim() ||
    amountMinor !== original.amount ||
    paidMinor !== original.paidAmount ||
    status !== original.status ||
    issueDate !== original.issueDate ||
    dueDate !== original.dueDate ||
    effectivePaidDate !== original.paidDate;

  function reset() {
    setDescription(original.description);
    setAmount(toMajor(original.amount));
    setPaidAmount(toMajor(original.paidAmount));
    setStatus(original.status);
    setIssueDate(original.issueDate);
    setDueDate(original.dueDate);
    setPaidDate(original.paidDate);
    setError("");
  }
  const deleteinvoice = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete invoice ${invoice.invoiceNumber}?`
    );
    if (!confirmed) return;

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    setError("");
    try {
      await handleInvoice({
        action: "delete",
        id: (invoice as any).id ?? (invoice as any)._id ?? "",
        companyId: invoice.companyId ?? "",
        customerId: invoice.companyId ?? "",
        method: "DELETE",
      });
      onSaved?.();
      onClose();
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
    } finally {
      setBusy(false);
    }
  }
  function changeStatus(next: InvoiceStatus) {
    setStatus(next);
    if (next === "paid") {
      if (!paidDate) setPaidDate(todayISO());
      if (paidMinor !== amountMinor) setPaidAmount(amount);
    } else if (status === "paid") {
      setPaidDate("");
    }
  }

  function validate(): string | null {
    if (!Number.isFinite(amount) || amount <= 0) return "Amount must be greater than 0.";
    if (!Number.isFinite(paidAmount) || paidAmount < 0) return "Paid amount cannot be negative.";
    if (paidMinor > amountMinor) return "Paid amount cannot exceed the invoice amount.";
    if (!issueDate) return "Issue date is required.";
    if (!dueDate) return "Due date is required.";
    if (dueDate < issueDate) return "Due date cannot be earlier than the issue date.";
    if (status === "paid") {
      if (!paidDate) return "Paid date is required when the status is Paid.";
      if (paidDate < issueDate) return "Paid date cannot be earlier than the issue date.";
    }
    return null;
  }

  function getChangeType() {
    const statusChanged = status !== original.status;
    const paymentChanged =
      paidMinor !== original.paidAmount || effectivePaidDate !== original.paidDate;
    const detailsChanged =
      description.trim() !== original.description.trim() ||
      amountMinor !== original.amount ||
      issueDate !== original.issueDate ||
      dueDate !== original.dueDate;

    if (statusChanged && (paymentChanged || detailsChanged)) return "update";
    if (statusChanged) return "status";
    if (paymentChanged) return "payment";
    if (detailsChanged) return "update";
    return "update";
  }

  async function save() {
    const problem = validate();

    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    setError("");
    try {
      await handleInvoice({
        action: getChangeType(),
        id: (invoice as any).id ?? (invoice as any)._id ?? "",
        companyId: invoice.companyId ?? "",
        customerId: invoice.customerId,
        description: description.trim() || undefined,
        amount: amountMinor,
        paidAmount: paidMinor,
        status,
        issueDate,
        dueDate,
        paidDate: status === "paid" ? paidDate : null,
        method: "PUT",
      });
      onSaved?.();
      onClose();
    } catch (e) {
      const msg = (e as Error).message;
      setError(msg);
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between border-b px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold">{invoice.invoiceNumber}</span>
              <span
                className={`rounded px-2 py-0.5 text-xs font-medium capitalize ${STATUS_THEME[invoice.status] ?? "bg-gray-100 text-gray-700"}`}
              >
                {STATUS_OPTIONS.find((o) => o.value === invoice.status)?.label ?? invoice.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              {invoice.customerName} · {invoice.customerId}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-xl leading-none text-gray-400 hover:text-gray-700"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="px-5 py-4">
          <div className="mb-4 flex flex-wrap gap-6 rounded-lg bg-gray-50 px-4 py-3 text-sm">
            <span>
              Total <b>{money(amountMinor)}</b>
            </span>
            <span>
              Paid <b>{money(paidMinor)}</b>
            </span>
            <span>
              Balance{" "}
              <b className={balanceMinor > 0 ? "text-amber-600" : "text-green-600"}>
                {money(balanceMinor)}
              </b>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Amount</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Paid amount</label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={paidAmount}
                onChange={(e) => setPaidAmount(Number(e.target.value) || 0)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Status</label>
              <select
                value={status}
                onChange={(e) => changeStatus(e.target.value as InvoiceStatus)}
                className={inputClass}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Paid date</label>
              <input
                type="date"
                value={paidDate}
                onChange={(e) => setPaidDate(e.target.value)}
                disabled={status !== "paid"}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Issue date</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Due date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional note shown on the invoice"
              className={inputClass}
            />
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium">Invoice no.</label>
            <input value={invoice.invoiceNumber} disabled className={inputClass} />
          </div>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex items-center justify-between gap-3 border-t px-5 py-3">
          <span className="text-sm text-red-600">{error}</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={deleteinvoice}
              className="rounded border px-3 py-1.5 text-sm text-gray-600 bg-red-500 hover:bg-red-600 cursor-pointer text-white"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={busy || !dirty}
              className="rounded border px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-50"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded border px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={!dirty || busy}
              className="rounded bg-blue-600 px-4 py-1.5 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {busy ? "Saving..." : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}