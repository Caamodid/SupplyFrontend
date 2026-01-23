"use client";

import { useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";

interface InvoiceFilters {
  InvoiceNo?: string;
  FromDate?: string;
  ToDate?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onApply: (filters: InvoiceFilters) => void;
}

export default function CustomerInvoiceFormModal({
  open,
  onClose,
  onApply,
}: Props) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        className="w-full max-w-md rounded-xl bg-white dark:bg-gray-900 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="mb-4 text-lg font-semibold text-center">
          Filter Invoices
        </h3>

        <div className="space-y-4">
          <Input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />

          <Input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />

          <Input
            placeholder="Invoice No (optional)"
            value={invoiceNo}
            onChange={(e) => setInvoiceNo(e.target.value)}
          />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>

          <Button
            onClick={() =>
              onApply({
                InvoiceNo: invoiceNo || undefined,
                FromDate: fromDate || undefined,
                ToDate: toDate || undefined,
              })
            }
          >
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
