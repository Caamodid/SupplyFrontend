"use client";

import { useEffect, useState, useRef } from "react";
import Input from "@/components/form/input/InputField";
import { SalesService } from "@/services/sales.service";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { 
  Search, 
  MoreVertical, 
  Eye, 
  FileText, 
  Calendar as CalendarIcon, 
  ArrowUpRight 
} from "lucide-react"; // Waxaad u baahan tahay lucide-react icons

/* =========================
   Types
========================= */
interface SaleDto {
  saleId: string;
  invoiceNumber: string;
  customerName: string;
  branchName: string;
  subTotal: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  balance: number;
  paymentStatus: "OPEN" | "PARTIAL" | "CLOSED" | "CANCELLED";
  saleDate: string;
}

/* =========================
   Status Badge (Modernized)
========================= */
function StatusBadge({ status }: { status: SaleDto["paymentStatus"] }) {
  const map: Record<SaleDto["paymentStatus"], string> = {
    OPEN: "bg-blue-50 text-blue-600 border-blue-100",
    PARTIAL: "bg-amber-50 text-amber-600 border-amber-100",
    CLOSED: "bg-emerald-50 text-emerald-600 border-emerald-100",
    CANCELLED: "bg-rose-50 text-rose-600 border-rose-100",
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wider ${map[status]}`}>
      {status}
    </span>
  );
}

/* =========================
   Action Menu (Modernized)
========================= */
function ActionMenu({ onView }: { onView: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((p) => !p)}
        className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
      >
        <MoreVertical size={18} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1 z-50 w-40 rounded-xl border border-gray-100 bg-white shadow-xl py-1 animate-in fade-in zoom-in duration-100">
          <button
            onClick={() => { onView(); setOpen(false); }}
            className="w-full px-4 py-2.5 text-sm text-left hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center gap-2"
          >
            <Eye size={16} /> View Details
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================
   Sales Table (DEFAULT EXPORT)
========================= */
export default function SalesTable() {
  const [sales, setSales] = useState<SaleDto[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  async function loadSales() {
    try {
      setLoading(true);
      const res = await SalesService.getAllSales();
      const salesList = res?.data?.data;
      setSales(Array.isArray(salesList) ? salesList : []);
    } catch (error) {
      toast.error("Ma suurtagalin in xogta la keeno");
      setSales([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadSales(); }, []);

  const filteredSales = sales.filter(
    (s) =>
      s.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.customerName.toLowerCase().includes(search.toLowerCase()) ||
      s.branchName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Sales Transactions</h2>
          <p className="text-sm text-gray-500">Manage and track all customer invoices.</p>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2.5 w-full md:w-80 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b">Invoice</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b">Customer</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b">Branch</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b text-right">Amount</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b text-center">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b">Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b text-right">Action</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-full"></div></td>
                  </tr>
                ))
              ) : filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center text-gray-400">
                      <FileText size={48} className="mb-2 opacity-20" />
                      <p className="text-sm font-medium">No sales found matching your search</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => (
                  <tr key={s.saleId} className="group hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">
                      <div className="flex items-center gap-2 font-mono text-blue-600">
                        {s.invoiceNumber}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-gray-800">{s.customerName}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {s.branchName}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-bold text-gray-900">${s.totalAmount.toLocaleString()}</div>
                      {s.balance > 0 && (
                        <div className="text-[10px] text-rose-500 font-medium">Due: ${s.balance.toLocaleString()}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <StatusBadge status={s.paymentStatus} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <CalendarIcon size={14} />
                        {new Date(s.saleDate).toLocaleDateString("en-GB", { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <ActionMenu onView={() => router.push(`/Sales/Detail/${s.saleId}`)} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Footer info */}
        {!loading && (
          <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
            <span>Showing {filteredSales.length} of {sales.length} transactions</span>
            <button onClick={loadSales} className="hover:text-blue-600 font-medium">Refresh Data</button>
          </div>
        )}
      </div>
    </div>
  );
}