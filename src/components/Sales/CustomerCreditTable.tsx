"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import { SalesService } from "@/services/sales.service";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import CreditFilterModal from "./CustomerCreditFormModal";

/* =========================
   Types
========================= */
interface CustomerCreditDto {
  customerId: string;
  customerName: string;
  phone?: string;
  invoiceNo?: string;
  totalCredit?: number;
  unpaidSalesCount?: number;
  lastSaleDate: string;
  oldestUnpaidDate?: string;
  creditStatus?: string;
}

export default function CustomerCreditTable() {
  const router = useRouter();

  const [credits, setCredits] = useState<CustomerCreditDto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<{
    fromDate?: string;
    toDate?: string;
    invoiceNo?: string;
  }>({});

  /* =========================
     LOAD DATA
  ========================= */
  async function loadCredits() {
    setLoading(true);
    try {
      const res = await SalesService.getCustomerCredits(filters);
      setCredits(res.data.data);
    } catch {
      toast.error("Failed to load customer credits");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCredits();
  }, [filters]);

  /* =========================
     SEARCH
  ========================= */
  const filteredCredits = credits.filter(
    (c) =>
      c.customerName.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search)
  );

  return (
    <div className="w-full rounded-xl bg-white p-6 dark:bg-gray-900">
      <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
        Customer Credits
      </h2>

      {/* Top Bar */}
      <div className="mb-4 flex items-center justify-between">
        <Input
          placeholder="Search customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />

        <Button size="sm" onClick={() => setFilterOpen(true)}>
          🔍 Filter
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100 dark:bg-gray-800 text-sm">
            <tr>
              <th className="px-3 py-3 text-left">Name</th>
              <th className="px-3 text-left">Phone</th>
              <th className="px-3 text-left">Total Credit</th>
              <th className="px-3 text-left">Status</th>
              <th className="px-3 text-left">No sales</th>
              <th className="px-3 text-left">Start</th>
              <th className="px-3 text-left">Last</th>
              <th className="px-3 text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-6 text-center">
                  Loading credits...
                </td>
              </tr>
            ) : (
              filteredCredits.map((c) => (
                <tr
                  key={c.customerId}
                  className="border-t hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="px-3 py-2 text-sm">{c.customerName}</td>
                  <td className="px-3 py-2 text-sm">{c.phone}</td>
                  <td className="px-3 py-2 text-sm">
                    ${c.totalCredit?.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium
                        ${
                          c.creditStatus === "HIGH"
                            ? "bg-red-100 text-red-600"
                            : c.creditStatus === "MEDIUM"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                    >
                      {c.creditStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-sm">{c.unpaidSalesCount}</td>

 <td className="px-3 py-2 text-sm">
  {/* Check if oldestUnpaidDate exists and convert to Date */}
  {c.lastSaleDate ? new Date(c.lastSaleDate).toISOString().split("T")[0] : "N/A"}
</td>

<td className="px-3 py-2 text-sm">
  {/* Check if oldestUnpaidDate exists and convert to Date */}
  {c.oldestUnpaidDate ? new Date(c.oldestUnpaidDate).toISOString().split("T")[0] : "N/A"}
</td>


          <td className="px-3 py-2 text-right">
  <Button
    variant="outline"
    onClick={() =>
      router.push(`/Sales/${c.customerId}`) // Navigate to the new page
    }
  >
    View
  </Button>
</td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Filter Modal */}
      <CreditFilterModal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={(f) => {
          setFilters(f);
          setFilterOpen(false);
        }}
      />
    </div>
  );
}
