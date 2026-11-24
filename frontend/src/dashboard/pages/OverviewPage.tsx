import { useEffect, useState } from "react";
import { useAppSelector } from "../../store";

export default function OverviewPage() {
  const user = useAppSelector((state) => state.auth.user);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [invoiceCount, setInvoiceCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const usersRes = await fetch("http://localhost:2000/api/users", {
          credentials: "include",
        });
        const usersData = await usersRes.json().catch(() => ({}));
        if (active) {
          setUserCount(Array.isArray(usersData?.data) ? usersData.data.length : (usersData?.count ?? 0));
        }

        if (user?.companyId) {
          const invRes = await fetch("http://localhost:2000/api/invoices?page=1&limit=1", {
            credentials: "include",
          });
          const invData = await invRes.json().catch(() => ({}));
          if (active) {
            setInvoiceCount(typeof invData?.TotalInvoice === "number" ? invData.TotalInvoice : 0);
          }
        } else {
          if (active) setInvoiceCount(null);
        }
      } catch {
        if (active) {
          setUserCount(0);
          setInvoiceCount(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user?.companyId]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center ">
        <h1 className="text-2xl font-bold">Overview</h1>
        <div className="rounded-full w-15 h-15 overflow-hidden">
          <div className="bg-white w-full h-full flex items-center justify-center ">
            {user?.name.trim().charAt(0).toUpperCase()}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/50 bg-white/40 p-6 shadow-lg shadow-blue-900/5 backdrop-blur-xl">
          <div className="text-sm text-slate-500">Users</div>
          <div className="mt-2 text-3xl font-bold text-blue-700">
            {loading ? "..." : userCount ?? 0}
          </div>
          <div className="mt-1 text-xs text-slate-400">From backend</div>
        </div>
        <div className="rounded-2xl border border-white/50 bg-white/40 p-6 shadow-lg shadow-blue-900/5 backdrop-blur-xl">
          <div className="text-sm text-slate-500">Invoices</div>
          <div className="mt-2 text-3xl font-bold text-blue-700">
            {loading ? "..." : invoiceCount === null ? "N/A" : invoiceCount}
          </div>
          <div className="mt-1 text-xs text-slate-400">From backend</div>
        </div>
      </div>
    </div>
  );
}