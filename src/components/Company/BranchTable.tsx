"use client";

import React, { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import BranchFormModal, {  BranchFormData } from "./BranchFormModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import { CompanyService } from "@/services/company.service";
import toast from "react-hot-toast";
import { UsersService } from "@/services/users.service";

/* =========================
   Types
========================= */
interface BranchDto {
  id: string;
  branchName: string;
  address: string;
  phone: string;
  companyId: string;
  compnayName: string;
  createdAt: string;
  createdBy: string;


}

/* =========================
   Action Menu
========================= */
function ActionMenu({
  openUp,
  onEdit,
  onDelete,
}: {
  openUp?: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-700"
      >
        ⋮
      </button>

      {open && (
        <div
          className={`absolute right-0 z-50 w-36 rounded-lg border bg-white shadow-lg
          dark:border-gray-700 dark:bg-gray-900
          ${openUp ? "bottom-full mb-2" : "top-full mt-2"}`}
        >
          <button
            onClick={() => {
              onEdit();
              setOpen(false);
            }}
            className="flex w-full gap-2 px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            ✏️ Edit
          </button>

          <button
            onClick={() => {
              onDelete();
              setOpen(false);
            }}
            className="flex w-full gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
          >
            🗑 Delete
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================
   Branch Table
========================= */
export default function BranchTable() {
  const [branches, setBranches] = useState<BranchDto[]>([]);
  const [search, setSearch] = useState(""); 

  const [openModal, setOpenModal] = useState(false);
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [selectedBranch, setSelectedBranch] = useState<BranchDto | null>(null);

  const [openDelete, setOpenDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(false);

  /* =========================
     LOAD USERS
  ========================= */
async function loadBranches() {
  setLoading(true);
  try {
    const res = await CompanyService.getAllBranches();
    setBranches(res.data.data);
  } catch (err: any) {
    // ✅ Read backend ResponseWrapper
    const apiResponse = err?.response?.data;

    if (apiResponse?.StatusCode === 403) {
      toast.error(apiResponse.Errors?.[0] || "Access denied");
    } else if (apiResponse?.StatusCode === 401) {
      toast.error("Please login to continue");
    } else {
      toast.error(apiResponse?.Message || "Failed to load branches");
    }
  } finally {
    setLoading(false);
  }
}


  useEffect(() => {
    loadBranches();
  }, []);

  /* =========================
     ADD / UPDATE
  ========================= */
async function handleSubmit(data: BranchFormData) {
  try {
    const payload = {
      companyId: data.companyId,
      branchName: data.branchName,
      address: data.address,
      phone: data.phone,
    };

    if (mode === "add") {
      await CompanyService.createBranch(payload);
      toast.success("Branch created successfully");
    } else {
      if (!selectedBranch?.id) {
        toast.error("Branch ID missing");
        return;
      }

      await CompanyService.updateBranch(selectedBranch.id, payload);
      toast.success("Branch updated successfully");
    }

    setOpenModal(false);
    loadBranches();
  } catch (err: any) {
    toast.error(err?.response?.data?.message || "Operation failed");
  }
}

  /* =========================
     DELETE
  ========================= */
 async function confirmDelete() {
  if (!selectedBranch) return;

  try {
    setDeleting(true);
    await CompanyService.deleteBranch(selectedBranch.id);
    toast.success("Branch deleted successfully");
    setOpenDelete(false);
    loadBranches();
  } catch {
    toast.error("Failed to delete branch");
  } finally {
    setDeleting(false);
  }
}


  /* =========================
     FILTER
  ========================= */
  const filteredBranches = branches.filter(
    (u) =>
      u.branchName.toLowerCase().includes(search.toLowerCase()) ||
      u.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-full rounded-xl bg-white px-6 pb-6 dark:bg-gray-900">
      <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white">
        Branches
      </h2>

      {/* Top Bar */}
      <div className="mb-4 flex items-center justify-between">
        <Input
          placeholder="Search branches..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
        <Button
          size="sm"
          onClick={() => {
            setMode("add");
            setSelectedBranch(null);
            setOpenModal(true);
          }}
        >
          + Add Branch
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr className="text-left text-sm text-gray-600 dark:text-gray-300">
              <th className="px-3 py-3">Branch</th>
              <th className="px-3">company</th>
              <th className="px-3">Phone</th>
              <th className="px-3">Address</th>
              <th className="px-3">CreatedAt</th>
              <th className="px-3">CreatedBy</th>
              <th className="px-3 text-right">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-6 text-center text-sm">
                  Loading branches...
                </td>
              </tr>
            ) : (
              filteredBranches.map((u, i) => (
                <tr
                  key={u.id}
                  className="border-t hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  {/* BRANCH */}
                
                  {/* EMAIL */}
                  <td className="px-3 text-sm text-gray-700 dark:text-gray-300">
                    {u.branchName}
                  </td>

                  {/* PHONE */}
                  <td className="px-3 text-sm font-mono text-gray-700 dark:text-gray-300">
                    {u.compnayName || "-"}
                  </td>

                  {/* ADDRESS */}
                  <td className="px-3 text-sm text-gray-600 dark:text-gray-400">
                    {u.phone || "-"}
                  </td>


                       {/* ADDRESS */}
                  <td className="px-3 text-sm text-gray-600 dark:text-gray-400">
                    {u.address || "-"}
                  </td>

            

                <td className="px-3 text-sm text-gray-600 dark:text-gray-400">
  {u.createdAt ? new Date(u.createdAt).toISOString().split("T")[0] : "-"}
</td>


                      <td className="px-3 text-sm text-gray-600 dark:text-gray-400">
                    {u.createdBy || "-"}
                  </td>


                  {/* ACTION */}
                  <td className="px-3 text-right">
                    <ActionMenu
                      openUp={i === filteredBranches.length - 1}
                      onEdit={() => {
                        setMode("edit");
                        setSelectedBranch(u);
                        setOpenModal(true);
                      }}
                      onDelete={() => {
                        setSelectedBranch(u);
                        setOpenDelete(true);
                      }}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ADD / EDIT MODAL */}
<BranchFormModal
  open={openModal}
  mode={mode}
  initialData={
    selectedBranch
      ? {
          branchName: selectedBranch.branchName,
          address: selectedBranch.address,
          phone: selectedBranch.phone,
          companyId: selectedBranch.companyId,
        }
      : undefined
  }
  onClose={() => setOpenModal(false)}
  onSubmit={handleSubmit}
/>


      {/* DELETE CONFIRM MODAL */}
      <ConfirmDeleteModal
        open={openDelete}
        loading={deleting}
        onClose={() => setOpenDelete(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
