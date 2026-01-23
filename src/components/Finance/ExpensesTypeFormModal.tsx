"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { toast } from "react-hot-toast";

/* =========================
   Types
========================= */
export interface ExpensesTypeFormData {
  name: string;
  description: string;
}

interface Props {
  open: boolean;
  mode: "add" | "edit";
  initialData?: ExpensesTypeFormData;
  onClose: () => void;
  onSubmit: (data: ExpensesTypeFormData) => Promise<void>; // ✅ async-safe
}

const emptyForm: ExpensesTypeFormData = {
  name: "",
  description: "",
};

/* =========================
   Modal Component
========================= */
export default function ExpensesTypeFormModal({
  open,
  mode,
  initialData,
  onClose,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<ExpensesTypeFormData>(emptyForm);
  const [errors, setErrors] =
    useState<Partial<Record<keyof ExpensesTypeFormData, string>>>({});
  const [loading, setLoading] = useState(false);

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
  const update = <K extends keyof ExpensesTypeFormData>(
    key: K,
    value: ExpensesTypeFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  /* =========================
     VALIDATION
  ========================= */
  const validate = () => {
    const e: typeof errors = {};

    if (!form.name.trim()) e.name = "Name is required";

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
      <div className="w-full max-w-3xl rounded-xl bg-white shadow-xl dark:bg-gray-900">
        {/* Header */}
        <div className="border-b p-5 text-center font-semibold dark:border-gray-800">
          {mode === "add" ? "Add Expense Type" : "Edit Expense Type"}
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
          <Field label="Expense Type Name" required error={errors.name}>
            <Input
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
            />
          </Field>

          <Field label="Description" error={errors.description}>
            <Input
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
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
   Field Helper
========================= */
function Field({
  label,
  children,
  error,
  required,
  full,
}: {
  label: string;
  children: React.ReactNode;
  error?: string;
  required?: boolean;
  full?: boolean;
}) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <Label>
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
