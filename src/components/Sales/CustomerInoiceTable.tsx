"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import { SalesService } from "@/services/sales.service";
import toast from "react-hot-toast";
import CreditFilterModal from "./CustomerInvoiceFormModal";

/* =========================
   Types
========================= */
interface InvoiceDto {
  invoiceId: string;
  invoiceNumber: string;
  customerName?: string;
  totalAmount: number;
  paid: number;
  discount: number;
  balance?: number;
  status?: string;
  createdAt?: string;
}

interface InvoiceFilters {
  InvoiceNo?: string;
  FromDate?: string;
  ToDate?: string;
}

export default function CustomerInvoiceTable() {
  /* =========================
     STATE
  ========================= */
  const [invoices, setInvoices] = useState<InvoiceDto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<InvoiceFilters>({});

  /* =========================
     LOAD DATA
  ========================= */
  async function loadInvoices() {
    setLoading(true);
    try {
      const res = await SalesService.getCustomerInvoice(filters);
      setInvoices(res.data.data);
    } catch {
      toast.error("Failed to load invoices");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInvoices();
  }, [filters]);

  /* =========================
     SEARCH (CLIENT-SIDE ONLY)
  ========================= */
  const filteredInvoices = invoices.filter((i) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;

    return (
      i.invoiceNumber?.toLowerCase().includes(q) ||
      i.customerName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full rounded-xl bg-white p-6 dark:bg-gray-900">
      <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
        Customer Invoices
      </h2>

      {/* =========================
          TOP BAR
      ========================= */}
      <div className="mb-4 flex items-center justify-between">
        <Input
          placeholder="Search invoice or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />

        <Button size="sm" onClick={() => setFilterOpen(true)}>
          🔍 Filter
        </Button>
      </div>

      {/* =========================
          TABLE
      ========================= */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100 dark:bg-gray-800 text-sm">
            <tr>
              <th className="px-3 py-3 text-left">Invoice No</th>
              <th className="px-3 text-left">Customer</th>
              <th className="px-3 text-left">Total</th>
              <th className="px-3 text-left">Paid</th>
              <th className="px-3 text-left">Discount</th>
              <th className="px-3 text-left">Balance</th>
              <th className="px-3 text-left">Status</th>
              <th className="px-3 text-left">Created At</th>
              <th className="px-3 text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="py-6 text-center">
                  Loading invoices...
                </td>
              </tr>
            ) : filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-6 text-center text-gray-500">
                  No invoices found
                </td>
              </tr>
            ) : (
              filteredInvoices.map((i) => (
                <tr
                  key={i.invoiceId}
                  className="border-t hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="px-3 py-2 text-sm">
                    {i.invoiceNumber}
                  </td>

                  <td className="px-3 py-2 text-sm">
                    {i.customerName || "N/A"}
                  </td>

                  <td className="px-3 py-2 text-sm">
                    ${i.totalAmount.toFixed(2)}
                  </td>

                  <td className="px-3 py-2 text-sm">
                    ${i.paid.toFixed(2)}
                  </td>

                  <td className="px-3 py-2 text-sm">
                    ${i.discount.toFixed(2)}
                  </td>

                  <td className="px-3 py-2 text-sm">
                    ${i.balance?.toFixed(2)}
                  </td>

                  <td className="px-3 py-2 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium
                        ${
                          i.status === "PARTIAL"
                            ? "bg-yellow-100 text-yellow-700"
                            : i.status === "CLOSED"
                            ? "bg-green-100 text-green-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                    >
                      {i.status}
                    </span>
                  </td>

                  <td className="px-3 py-2 text-sm">
                    {i.createdAt
                      ? new Date(i.createdAt).toISOString().split("T")[0]
                      : "N/A"}
                  </td>

                  <td className="px-3 py-2 text-right">
                    <Button
                      variant="outline"
                      onClick={() =>
                        window.open(`/Invoice/${i.invoiceId}`, "_blank")
                      }
                    >
                      Print
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* =========================
          FILTER MODAL
      ========================= */}
      <CreditFilterModal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={(f) => {
          setFilters(f); // 🔑 SAME CONTRACT
          setFilterOpen(false);
        }}
      />
    </div>
  );
}
