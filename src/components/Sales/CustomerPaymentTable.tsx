"use client";

import { useEffect, useState } from "react";
import Input from "@/components/form/input/InputField";
import Button from "@/components/ui/button/Button";
import { SalesService } from "@/services/sales.service";

import toast from "react-hot-toast";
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

export default function CustomerPaymentPage() {
  /* =========================
     STATE
  ========================= */
  const [credits, setCredits] = useState<CustomerCreditDto[]>([]);
  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerCreditDto | null>(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);

  const [payAmount, setPayAmount] = useState<number>(0);
  const [remark, setRemark] = useState("");

  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<{
    fromDate?: string;
    toDate?: string;
    invoiceNo?: string;
  }>({});

  /* =========================
     LOAD CUSTOMER CREDITS
  ========================= */
  async function loadCredits() {
    setLoading(true);
    try {
      //alert("component hit");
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
     FILTER SEARCH
  ========================= */
  const filteredCredits = credits.filter(
    (c) =>
      c.customerName.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search)
  );

  /* =========================
     SUBMIT PAYMENT
  ========================= */
  async function handleSubmitPayment() {
    if (!selectedCustomer) return;

    if (payAmount <= 0) {
      toast.error("Enter a valid payment amount");
      return;
    }

    if (payAmount > (selectedCustomer.totalCredit ?? 0)) {
      toast.error("Payment exceeds total credit");
      return;
    }

    setPaying(true);
    try {
      await SalesService.payCustomerRemaining({
        customerId: selectedCustomer.customerId,
        amount: payAmount,
        remark,
      });

      toast.success("Payment successful");

      setSelectedCustomer(null);
      setPayAmount(0);
      setRemark("");

      loadCredits();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Payment failed");
    } finally {
      setPaying(false);
    }
  }

  /* =========================
     UI
  ========================= */
  return (
    <div className="w-full p-6">
      <h2 className="mb-6 text-2xl font-semibold text-gray-800 dark:text-white">
        Customer Payment
      </h2>

      {/* =========================
          CUSTOMER TABLE (FULL WIDTH)
      ========================= */}
      <div className="w-full rounded-xl bg-white p-6 dark:bg-gray-900">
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
                <th className="px-3 text-left">No Sales</th>
                <th className="px-3 text-left">Oldest</th>
                <th className="px-3 text-left">Last</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center">
                    Loading credits...
                  </td>
                </tr>
              ) : (
                filteredCredits.map((c) => (
                  <tr
                    key={c.customerId}
                    onClick={() => {
                      setSelectedCustomer(c);
                      setPayAmount(c.totalCredit ?? 0);
                      setRemark("");
                    }}
                    className={`cursor-pointer border-t
                      ${
                        selectedCustomer?.customerId === c.customerId
                          ? "bg-green-50 dark:bg-gray-700"
                          : "hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                  >
                    <td className="px-3 py-2 text-sm">
                      {c.customerName}
                    </td>
                    <td className="px-3 py-2 text-sm">
                      {c.phone || "N/A"}
                    </td>
                    <td className="px-3 py-2 text-sm font-medium text-red-600">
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
                    <td className="px-3 py-2 text-sm">
                      {c.unpaidSalesCount}
                    </td>
                    <td className="px-3 py-2 text-sm">
                      {c.oldestUnpaidDate
                        ? new Date(c.oldestUnpaidDate)
                            .toISOString()
                            .split("T")[0]
                        : "N/A"}
                    </td>
                    <td className="px-3 py-2 text-sm">
                      {new Date(c.lastSaleDate)
                        .toISOString()
                        .split("T")[0]}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =========================
          BOTTOM PAYMENT PANEL
      ========================= */}
      {selectedCustomer && (
        <div className="mt-6 rounded-xl bg-white p-6 dark:bg-gray-900">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* LEFT: CUSTOMER INFO */}
            <div>
              <h3 className="mb-3 text-lg font-semibold">
                Selected Customer
              </h3>

              <div className="space-y-2 text-sm">
                <p>
                  <strong>Name:</strong> {selectedCustomer.customerName}
                </p>
                <p>
                  <strong>Phone:</strong>{" "}
                  {selectedCustomer.phone || "N/A"}
                </p>
                <p>
                  <strong>Total Credit:</strong>{" "}
                  <span className="text-red-600 font-semibold">
                    ${selectedCustomer.totalCredit?.toFixed(2)}
                  </span>
                </p>
                <p>
                  <strong>Unpaid Sales:</strong>{" "}
                  {selectedCustomer.unpaidSalesCount}
                </p>
              </div>
            </div>

            {/* RIGHT: PAYMENT INPUTS */}
            <div>
              <h3 className="mb-3 text-lg font-semibold">
                Receive Payment
              </h3>

              <div className="mb-4">
                <label className="block text-sm mb-1">
                  Paid Amount
                </label>
                <Input
                  type="number"
                  min="0"
                  max={String(selectedCustomer.totalCredit ?? 0)}
                  value={payAmount}
                  onChange={(e) =>
                    setPayAmount(Number(e.target.value))
                  }
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm mb-1">
                  Remark
                </label>
                <Input
                  placeholder="Optional remark"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                />
              </div>

              <Button
                className="w-full"
                loading={paying}
                onClick={handleSubmitPayment}
              >
                Submit Payment
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* =========================
          FILTER MODAL
      ========================= */}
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
