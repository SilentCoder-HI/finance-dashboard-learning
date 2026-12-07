import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SortingState } from "@tanstack/react-table";
import {
  Box,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { Edit } from "lucide-react";

import { useAppSelector } from "../../store";
import { MetricCard } from "@Components/ui/cards";
import { hasPermission } from "../../types";
import { fetchCompanyInvoices } from "../../services/userService";
import ManageInvoicesModal from "@Components/ManageInvociesModal"

const features = tableFeatures({
  columnVisibilityFeature,
  globalFilteringFeature,
  columnFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
});

const columnHelper = createColumnHelper<any, any>();

const STATUS_COLOR_MAP = {
  paid: "success",
  pending: "secondary",
  overdue: "error",
  draft: "info",
  cancelled: "warning",
} as const;

export function Invoices() {
  const user = useAppSelector((state) => state.auth.user);
  const access = hasPermission(user?.permissions ?? [], "invoice:read");

  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([]);

  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [revenueStats, setRevenueStats] = useState("");
  const [totalInvoice, setTotalInvoice] = useState(0);
  const [all_customer_length, setAllCustomerLength] = useState("");

  const loadInvoices = useCallback(async () => {
    try {
      const page = pagination.pageIndex + 1;
      const limit = pagination.pageSize;
      const data = await fetchCompanyInvoices({ page, limit });
      if (!isMountedRef.current) return;

      setInvoices(data?.Invoice ? data.Invoice : []);
      setRevenueStats(data?.RevenueStats ?? null);
      setTotalInvoice(data?.TotalInvoice ?? 0);
      setAllCustomerLength(data?.Customer ?? 0);
    } catch (error) {
      console.error("Failed to fetch invoices:", error);
      if (isMountedRef.current) {
        setInvoices([]);
      }
    }
  }, [pagination.pageIndex, pagination.pageSize]);

  useEffect(() => {
    loadInvoices();
  }, [user, loadInvoices]);

  const data = useMemo(() => {
    if (!user || !access) return [];
    return invoices;
  }, [user, access, invoices]);

  const columns = useMemo(
    () => [
      columnHelper.accessor("invoiceNumber", { header: "Invoice ID" }),
      columnHelper.accessor("issueDate", {
        header: "Issue Date",
        cell: (info) =>
          info.getValue()
            ? new Date(info.getValue()).toLocaleDateString("en-US")
            : "-",
      }),
      columnHelper.accessor("dueDate", {
        header: "Due Date",
        cell: (info) =>
          info.getValue()
            ? new Date(info.getValue()).toLocaleDateString("en-US")
            : "-",
      }),
      columnHelper.accessor("customerName", { header: "Customer" }),
      columnHelper.accessor("description", { header: "Description" }),
      columnHelper.accessor("amount", {
        header: "Amount",
        cell: (info) => {
          const rawValue = Number(info.getValue() ?? 0);
          const dollars = rawValue / 100; // Converts cents to dollars

          return `$${dollars.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`;
        },
      }),
      columnHelper.accessor("paidAmount", {
        header: "Paid",
        cell: (info) => {
          const rawValue = Number(info.getValue() ?? 0);
          const dollars = rawValue / 100; // Converts cents to dollars

          return `$${dollars.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`;
        },
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => {
          const status = info.getValue() as keyof typeof STATUS_COLOR_MAP;
          const color = STATUS_COLOR_MAP[status] ?? "default";

          return (
            <Chip
              label={status}
              color={color}
              size="small"
              sx={{ textTransform: "capitalize" }}
            />
          );
        },
      }),
      columnHelper.display({
        id: "Manage",
        header: "Manage",
        cell: ({ row }) => (
          <Edit
            className="text-blue-400 cursor-pointer hover:text-red-500"
            onClick={() => setSelectedInvoice(row.original)}
          />
        ),
      }),
    ],
    []
  );

  const table = useTable({
    data,
    columns,
    features,
    state: { globalFilter, pagination, sorting },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    manualPagination: true,
    rowCount: totalInvoice,
  });

  if (!user) return <Box sx={{ p: 4 }}>Please log in.</Box>;

  return (
    <Box sx={{ p: 4 }}>
      <Box
        sx={{
          mb: 2,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Invoices
        </Typography>
        <TextField
          size="small"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Search"
        />
      </Box>

      <Box className="grid grid-cols-3 gap-9 my-10">
        <MetricCard design=" p-5" title="Total Rev" value={revenueStats} accent="black" />
        <MetricCard design=" p-5" title="Total Invoices" value={String(totalInvoice)} accent="black" />
        <MetricCard design=" p-5" title="Total Customer" value={all_customer_length} accent="black" />
      </Box>

      <Paper variant="outlined" sx={{ overflow: "hidden" }}>
        <Table size="small">
          <TableHead>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableCell
                    key={h.id}
                    onClick={h.column.getToggleSortingHandler()}
                    sx={{ fontWeight: 700, cursor: "pointer" }}
                  >
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" sx={{ py: 3 }}>
                  <Typography>No Invoice Data Found</Typography>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Paper>

      <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between" }}>
        <Button
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Typography>
          Page {table.state.pagination.pageIndex + 1} of{" "}
          {Math.max(table.getPageCount(), 1)}
        </Typography>
        <Button
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </Box>

      {selectedInvoice && (
        <ManageInvoicesModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onSaved={loadInvoices}
        />
      )}
    </Box>
  );
}