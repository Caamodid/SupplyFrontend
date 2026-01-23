"use client";

import React, { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import ExpensesFormModal, {
  ExpensesFormData,
} from "./ExpensesFormModal";
import ConfirmDeleteModal from "../Company/ConfirmDeleteModal";
import { FinanceService } from "@/services/finance.service";
import toast from "react-hot-toast";

/* =========================
   DTO
========================= */
interface ExpenseDto {
  expenseId: string;
  categoryName: string;
  branchName: string;
  amount: number;
  expenseDate: string;
  remark?: string;
  createBy?: string;
}

/* =========================
   ACTION MENU
========================= */
function ActionMenu({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className="rounded-full p-2 hover:bg-gray-100"
      >
        ⋮
      </button>

      {open && (
        <div className="absolute right-0 z-50 w-36 rounded-lg border bg-white shadow-lg">
          <button
            onClick={() => {
              onEdit();
              setOpen(false);
            }}
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50"
          >
            ✏️ Edit
          </button>

          <button
            onClick={() => {
              onDelete();
              setOpen(false);
            }}
            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
          >
            🗑 Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================
   EXPENSES TABLE
========================= */
export default function ExpensesTable() {
  const [data, setData] = useState<ExpenseDto[]>([]);
  const [search, setSearch] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selected, setSelected] = useState<ExpenseDto | null>(null);

  const [openDelete, setOpenDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  /* =========================
     LOAD EXPENSES
  ========================= */
  async function load() {
    try {
      const res = await FinanceService.getAllExpenses();
      setData(res.data.data);
    } catch {
      toast.error("Failed to load expenses");
    }
  }

  useEffect(() => {
    load();
  }, []);

  /* =========================
     ADD / UPDATE
  ========================= */
  async function handleSubmit(form: ExpensesFormData) {
    try {
      if (mode === "add") {
        await FinanceService.CreateExpensesAsyn(form);
        toast.success("Expense created");
      } else {
        if (!selected) return;
        //await FinanceService.updateExpense(selected.expenseId, form);
        toast.success("Expense updated");
      }

      setOpenModal(false);
      load();
    } catch {
      toast.error("Operation failed");
    }
  }

  /* =========================
     DELETE
  ========================= */
  async function confirmDelete() {
    if (!selected) return;

    try {
      setDeleting(true);
      //await FinanceService.deleteExpense(selected.expenseId);
      toast.success("Expense deleted");
      setOpenDelete(false);
      load();
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  /* =========================
     FILTER
  ========================= */
  const filtered = data.filter(
    (x) =>
      x.categoryName.toLowerCase().includes(search.toLowerCase()) ||
      x.branchName.toLowerCase().includes(search.toLowerCase()) ||
      x.remark?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rounded-xl bg-white p-6">
      <h2 className="mb-4 text-xl font-semibold">Expenses</h2>

      <div className="mb-4 flex justify-between">
        <Input
          placeholder="Search expenses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button
          onClick={() => {
            setMode("add");
            setSelected(null);
            setOpenModal(true);
          }}
        >
          + Add Expense
        </Button>
      </div>

      <table className="w-full border-collapse">
        <thead className="bg-gray-50 text-sm">
          <tr>
            <th className="px-3 py-2 text-left">Category</th>
            <th className="px-3 py-2 text-left">Branch</th>
            <th className="px-3 py-2 text-left">Amount</th>
            <th className="px-3 py-2 text-left">Expense Date</th>
            <th className="px-3 py-2 text-left">Created By</th>
            <th className="px-3 py-2 text-right">Action</th>
          </tr>
        </thead>

        <tbody>
          {filtered.map((x) => (
            <tr key={x.expenseId} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2">{x.categoryName}</td>
              <td className="px-3 py-2">{x.branchName}</td>
              <td className="px-3 py-2 font-medium">{x.amount}</td>
              <td className="px-3 py-2">
                {new Date(x.expenseDate).toLocaleDateString("en-GB")}
              </td>
              <td className="px-3 py-2">{x.createBy || "-"}</td>
              <td className="px-3 py-2 text-right">
                <ActionMenu
                  onEdit={() => {
                    setMode("edit");
                    setSelected(x);
                    setOpenModal(true);
                  }}
                  onDelete={() => {
                    setSelected(x);
                    setOpenDelete(true);
                  }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ExpensesFormModal
        open={openModal}
        mode={mode}
        initialData={
          selected
            ? {
                expenseCategoryId: "", // keep empty unless you fetch by ID
                amount: selected.amount,
                remark: selected.remark ?? "",
              }
            : undefined
        }
        onClose={() => setOpenModal(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDeleteModal
        open={openDelete}
        loading={deleting}
        onClose={() => setOpenDelete(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
