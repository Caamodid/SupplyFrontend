"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { FinanceService } from "@/services/finance.service";
import toast from "react-hot-toast";

/* =========================
   TYPES
========================= */
export interface ExpensesFormData {
  expenseCategoryId: string;
  amount: number;
  remark: string;
}

interface ExpenseCategoryDto {
  id: string;
  name: string;
}

interface Props {
  open: boolean;
  mode: "add" | "edit";
  initialData?: ExpensesFormData;
  onClose: () => void;
  onSubmit: (data: ExpensesFormData) => Promise<void>;
}

/* =========================
   DEFAULT FORM
========================= */
const emptyForm: ExpensesFormData = {
  expenseCategoryId: "",
  amount: 0,
  remark: "",
};

export default function ExpensesFormModal({
  open,
  mode,
  initialData,
  onClose,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<ExpensesFormData>(emptyForm);
  const [errors, setErrors] =
    useState<Partial<Record<keyof ExpensesFormData, string>>>({});
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState<ExpenseCategoryDto[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  /* =========================
     LOAD EXPENSE CATEGORIES
  ========================= */
  useEffect(() => {
    if (!open) return;

    const loadCategories = async () => {
      try {
        setLoadingCategories(true);
        const res = await FinanceService.getAllExpensesType();
        setCategories(res.data.data ?? []);
      } catch {
        toast.error("Failed to load expense categories");
        setCategories([]);
      } finally {
        setLoadingCategories(false);
      }
    };

    loadCategories();
  }, [open]);

  /* =========================
     INIT FORM
  ========================= */
  useEffect(() => {
    setForm(mode === "edit" && initialData ? initialData : emptyForm);
    setErrors({});
  }, [mode, initialData, open]);

  /* =========================
     UPDATE FIELD
  ========================= */
  const update = <K extends keyof ExpensesFormData>(
    key: K,
    value: ExpensesFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  /* =========================
     VALIDATION
  ========================= */
  const validate = () => {
    const e: typeof errors = {};

    if (!form.expenseCategoryId)
      e.expenseCategoryId = "Expense category is required";

    if (form.amount <= 0)
      e.amount = "Amount must be greater than zero";

    Object.values(e).forEach((m) => m && toast.error(m));
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* =========================
     SUBMIT
  ========================= */
  const submit = async () => {
    if (!validate() || loading) return;
    setLoading(true);
    await onSubmit(form);
    setLoading(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div
        className="w-full max-w-xl rounded-xl bg-white dark:bg-gray-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative border-b p-5 text-center font-semibold">
          {mode === "add" ? "Add Expense" : "Edit Expense"}
          <button
            onClick={onClose}
            className="absolute right-5 top-1/2 -translate-y-1/2 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-6 p-6">
          {/* Expense Category */}
          <Field label="Expense Category" required error={errors.expenseCategoryId}>
            <select
              className="w-full rounded-md border px-3 py-2 dark:bg-gray-800"
              value={form.expenseCategoryId}
              onChange={(e) => update("expenseCategoryId", e.target.value)}
              disabled={loadingCategories}
            >
              <option value="">
                {loadingCategories ? "Loading categories..." : "Select category"}
              </option>

              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          {/* Amount */}
          <Field label="Amount" required error={errors.amount}>
            <Input
              type="number"
              value={form.amount}
              onChange={(e) => update("amount", Number(e.target.value))}
            />
          </Field>

          {/* Remark */}
          <Field label="Remark">
            <Input
              value={form.remark}
              onChange={(e) => update("remark", e.target.value)}
            />
          </Field>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t p-5">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={loading}>
            {loading ? "Saving..." : mode === "add" ? "Create" : "Update"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* =========================
   FIELD HELPER
========================= */
function Field({
  label,
  children,
  error,
  required,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <div>
      <Label>
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
