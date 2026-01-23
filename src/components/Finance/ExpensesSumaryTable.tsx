"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import { FinanceService } from "@/services/finance.service";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import ExpensSummaryFilterModal from "./expensesSumaryFormModal";

/* =========================
   Types
========================= */
interface CustomerCreditDto {
  categoryName: string;
  totalAmount: number;
  lastExpenseAt?: string;

}

export default function ExpensesSummaryTable() {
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
      const res = await FinanceService.getExpensesSummary(filters);
      setExpensesSumary(res.data.data);
    } catch {
      toast.error("Failed to load Expenses Summary");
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
      c.categoryName.toLowerCase().includes(search.toLowerCase()) 
  );

  return (
    <div className="w-full rounded-xl bg-white p-6 dark:bg-gray-100">
      <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
        Expenses Summary 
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
              <th className="px-3 py-3 text-left">Category Name</th>
              <th className="px-3 text-left">Total Amount</th>
              <th className="px-3 text-left">last ExpenseAt</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-6 text-center">
                  Loading Expenses Summary...
                </td>
              </tr>
            ) : (
              filteredExpenses.map((c) => (
                <tr
                  key={c.categoryName}
                  className="border-t hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="px-3 py-2 text-sm">{c.categoryName}</td>
                  <td className="px-3 py-2 text-sm">{c.totalAmount}</td>
                 

 <td className="px-3 py-2 text-sm">
  {/* Check if oldestUnpaidDate exists and convert to Date */}
  {c.lastExpenseAt ? new Date(c.lastExpenseAt).toISOString().split("T")[0] : "N/A"}
</td>


                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Filter Modal */}
      <ExpensSummaryFilterModal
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
  