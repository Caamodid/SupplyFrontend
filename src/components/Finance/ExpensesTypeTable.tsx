"use client";

import React, { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import ExpensesTypeFormModal, {
  ExpensesTypeFormData,
} from "./ExpensesTypeFormModal";
import ConfirmDeleteModal from "../Company/ConfirmDeleteModal";
import { FinanceService } from "@/services/finance.service";
import toast from "react-hot-toast";

/* =========================
   DTO (API / DB)
========================= */
interface ExpensesTypeDto {
  id: string;
  name: string;
  description: string;
  isActive?: boolean;
  createdBy?: string;
  createdAt?: string;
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
   TABLE
========================= */
export default function ExpensesTypeTable() {
  const [data, setData] = useState<ExpensesTypeDto[]>([]);
  const [search, setSearch] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selected, setSelected] = useState<ExpensesTypeDto | null>(null);

  const [openDelete, setOpenDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  /* =========================
     LOAD
  ========================= */
  async function load() {
    try {
      const res = await FinanceService.getAllExpensesType();
      setData(res.data.data);
    } catch {
      toast.error("Failed to load expense types");
    }
  }

  useEffect(() => {
    load();
  }, []);

  /* =========================
     ADD / UPDATE
  ========================= */
  async function handleSubmit(form: ExpensesTypeFormData) {
    try {
      if (mode === "add") {
        await FinanceService.CreateExpensesTypeAsyn(form);
        toast.success("Expense type created");
      } else {
        if (!selected?.id) return;
        await FinanceService.updateExpensesType(selected.id, form);
        toast.success("Expense type updated");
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
     // await FinanceService.deleteExpensesType(selected.id);
      toast.success("Deleted successfully");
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
      x.name.toLowerCase().includes(search.toLowerCase()) ||
      x.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="rounded-xl bg-white p-6">
      <h2 className="mb-4 text-xl font-semibold">Expense Types</h2>

      <div className="mb-4 flex justify-between">
        <Input
          placeholder="Search..."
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
          + Add
        </Button>
      </div>
<table className="w-full border-collapse">
  <thead className="bg-gray-50 text-sm">
    <tr>
      <th className="px-3 py-2 text-left">Name</th>
      <th className="px-3 py-2 text-left">Description</th>
      <th className="px-3 py-2 text-left">Created User</th>
      <th className="px-3 py-2 text-left">Created At</th>
      <th className="px-3 py-2 text-right">Action</th>
    </tr>
  </thead>

  <tbody>
    {filtered.map((x) => (
      <tr key={x.id} className="border-t hover:bg-gray-50">
        <td className="px-3 py-2">{x.name}</td>
        <td className="px-3 py-2">{x.description}</td>
        <td className="px-3 py-2">{x.createdBy || "-"}</td>

        <td className="px-3 py-2 text-sm">
          {x.createdAt
            ? new Date(x.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "-"}
        </td>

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


      <ExpensesTypeFormModal
        open={openModal}
        mode={mode}
        initialData={
          selected
            ? { name: selected.name, description: selected.description }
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
