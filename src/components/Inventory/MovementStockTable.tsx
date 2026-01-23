"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import { ProductService } from "@/services/product.service";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import CreditFilterModal from "./MovementFormModal";

/* =========================
   Types
========================= */
interface StockMovementDto {
  id: string;  // Assuming you have an `id` field, or use a unique identifier.
  productName: string;
  branchName: string;
  quantityChange?: string;
  movementType?: string;
  reason?: string;
  createdBy?: string;
  createdAt: string;
}

export default function StockMovementTable() {
  const router = useRouter();

  const [movement, setMovement] = useState<StockMovementDto[]>([]);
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
  async function loadStockMovement() {
    setLoading(true);
    try {
      const res = await ProductService.getMovementList(filters);
      setMovement(res.data.data);
    } catch {
      toast.error("Failed to load customer credits");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStockMovement();
  }, [filters]);

  /* =========================
     SEARCH
  ========================= */
  const filteredCredits = movement.filter(
    (c) =>
      c.productName.toLowerCase().includes(search.toLowerCase()) ||
      c.branchName?.includes(search)
  );

  return (
    <div className="w-full rounded-xl bg-white p-6 dark:bg-gray-900">
      <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
        Movement Stock Track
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
              <th className="px-3 py-3 text-left">Product Name</th>
              <th className="px-3 text-left">Branch Name</th>
              <th className="px-3 text-left">Change</th>
              <th className="px-3 text-left">Movement Type</th>
              <th className="px-3 text-left">Remark</th>
              <th className="px-3 text-left">CreatedBy</th>
              <th className="px-3 text-left">CreateAt</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-6 text-center">
                  Loading Movement...
                </td>
              </tr>
            ) : (
              filteredCredits.map((c, index) => (
                <tr
                  key={c.id || `${c.productName}-${index}`} // Use a unique id or combination of fields
                  className="border-t hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <td className="px-3 py-2 text-sm">{c.productName}</td>
                  <td className="px-3 py-2 text-sm">{c.branchName}</td>
                  <td className="px-3 py-2 text-sm">{c.quantityChange}</td>
                  <td className="px-3 py-2 text-sm">{c.movementType}</td>
                  <td className="px-3 py-2 text-sm">
                    {c.reason || "Not remark"} {/* Display 'Not remark' if reason is empty */}
                  </td>
                  <td className="px-3 py-2 text-sm">{c.createdBy}</td>
                  <td className="px-3 py-2 text-sm">
                    {c.createdAt ? new Date(c.createdAt).toISOString().split("T")[0] : "N/A"}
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
