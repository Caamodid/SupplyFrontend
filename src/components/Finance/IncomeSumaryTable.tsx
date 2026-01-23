"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import { FinanceService } from "@/services/finance.service";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import IncomeSummaryFilterModal from "./IncomeSumaryFormModal";

/* =========================
   Types
========================= */
interface CustomerCreditDto {
  period: string;
  totalRevenue: number;
  lastCreatedAt?: string;

}

export default function IncomeSummaryTable() {
  const router = useRouter();

  const [expenses, setExpensesSumary] = useState<CustomerCreditDto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<{
    fromDate?: string;
    toDate?: string;
  }>({});

  /* =========================
     LOAD DATA
  ========================= */
  async function loadExpensesSumary() {
    setLoading(true);
    try {
      const res = await FinanceService.getIncomeSummary(filters);
      setExpensesSumary(res.data.data);
    } catch {
      toast.error("Failed to load Income Summary");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExpensesSumary();
  }, [filters]);

  /* =========================
     SEARCH
  ========================= */
  const filteredExpenses = expenses.filter(
    (c) =>
      c.period.toLowerCase().includes(search.toLowerCase()) 
  );

  return (
    <div className="w-full rounded-xl bg-white p-6 dark:bg-gray-900">
      <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
        Income Summary 
      </h2>

      {/* Top Bar */}
      <div className="mb-4 flex items-center justify-between">
        <Input
          placeholder="Search Income Summary..."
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
              <th className="px-3 py-3 text-left">Period Date</th>
              <th className="px-3 text-left">Total Amount</th>
              <th className="px-3 text-left">last Date</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-6 text-center">
                  Loading Income Summary...
                </td>
              </tr>
            ) : (
              filteredExpenses.map((c) => (
                <tr
                  key={c.period}
                  className="border-t hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="px-3 py-2 text-sm">
  {/* Check if oldestUnpaidDate exists and convert to Date */}
  {c.period ? new Date(c.period).toISOString().split("T")[0] : "N/A"}
</td>

                  <td className="px-3 py-2 text-sm">{c.totalRevenue}</td>
                 

 <td className="px-3 py-2 text-sm">
  {/* Check if oldestUnpaidDate exists and convert to Date */}
  {c.lastCreatedAt ? new Date(c.lastCreatedAt).toISOString().split("T")[0] : "N/A"}
</td>


                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Filter Modal */}
      <IncomeSummaryFilterModal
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
