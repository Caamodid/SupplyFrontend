"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { toast } from "react-hot-toast";
import { CompanyService } from "@/services/company.service";

/* =========================
   Types
========================= */
export interface CustomerFormData {
  name: string;
  phone: string;
  email: string;
  address: string;
  customerType: string;
  branchId: string;
}

interface Branch {
  id: string;
  branchName: string;
}

interface Props {
  open: boolean;
  mode: "add" | "edit";
  initialData?: CustomerFormData;
  onClose: () => void;
  onSubmit: (data: CustomerFormData) => void;
}

const emptyForm: CustomerFormData = {
  name: "",
  phone: "",
  email: "",
  address: "",
  customerType: "",
  branchId: "",
};

export default function CustomerFormModal({
  open,
  mode,
  initialData,
  onClose,
  onSubmit,
}: Props) {
  const [form, setForm] = useState<CustomerFormData>(emptyForm);
  const [errors, setErrors] =
    useState<Partial<Record<keyof CustomerFormData, string>>>({});
  const [loading, setLoading] = useState(false);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(false);

  /* =========================
     LOAD BRANCHES
  ========================= */
  useEffect(() => {
    if (!open) return;

    const fetchBranches = async () => {
      try {
        setLoadingBranches(true);
        const res = await CompanyService.getAllBranches();
        setBranches(res.data.data ?? []);
      } catch {
        toast.error("Failed to load branches");
        setBranches([]);
      } finally {
        setLoadingBranches(false);
      }
    };

    fetchBranches();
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
  const update = <K extends keyof CustomerFormData>(
    key: K,
    value: CustomerFormData[K]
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
    if (!form.phone.trim()) e.phone = "Phone is required";
    if (!form.customerType) e.customerType = "Customer type is required";
    if (!form.branchId) e.branchId = "Branch is required";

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
      <div className="w-full max-w-3xl bg-white dark:bg-gray-900 rounded-xl shadow-xl">
        {/* Header */}
        <div className="p-5 border-b dark:border-gray-800 text-center font-semibold">
          {mode === "add" ? "Add Customer" : "Edit Customer"}
        </div>

      {/* Body */}
<div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
  {/* Row 1: Name and Phone */}
  <Field label="Customer Name" required error={errors.name}>
    <Input
      value={form.name}
      onChange={(e) => update("name", e.target.value)}
    />
  </Field>

  <Field label="Phone" required error={errors.phone}>
    <Input
      value={form.phone}
      onChange={(e) => update("phone", e.target.value)}
    />
  </Field>

  {/* Row 2: Email and Type */}
  <Field label="Email">
    <Input
      value={form.email}
      onChange={(e) => update("email", e.target.value)}
    />
  </Field>

  <Field label="Customer Type" required error={errors.customerType}>
    <select
      className="w-full rounded-md border px-3 py-2 dark:bg-gray-800"
      value={form.customerType}
      onChange={(e) => update("customerType", e.target.value)}
    >
      <option value="">Select type</option>
      <option value="REGULAR">Regular</option>
      <option value="VIP">VIP</option>
      <option value="WHOLESALE">Wholesale</option>
      <option value="CREDIT">Credit</option>
    </select>
  </Field>

  {/* Row 3: Branch */}
  <Field label="Branch" required error={errors.branchId}>
    <select
      className="w-full rounded-md border px-3 py-2 dark:bg-gray-800"
      value={form.branchId}
      onChange={(e) => update("branchId", e.target.value)}
      disabled={loadingBranches}
    >
      <option value="">Select branch</option>
      {branches.map((b) => (
        <option key={b.id} value={b.id}>
          {b.branchName}
        </option>
      ))}
    </select>
  </Field>

  {/* Empty space for better alignment on large screens */}
  <div />

  {/* Row 4: Address (full-width) */}
  <Field label="Address" full>
    <Input
      value={form.address}
      onChange={(e) => update("address", e.target.value)}
    />
  </Field>
</div>


        {/* Footer */}
        <div className="p-5 border-t flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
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
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  );
}
