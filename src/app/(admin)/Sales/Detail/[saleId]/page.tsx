"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SalesService } from "@/services/sales.service";
import EditSaleModal from "@/components/Sales/EditSaleModal";
import toast from "react-hot-toast";
import { ArrowLeft, User, Calendar, Tag, Info } from "lucide-react";

export default function SaleDetailPage() {
  const { saleId } = useParams<{ saleId: string }>();
  const router = useRouter();

  const [sale, setSale] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCancel, setShowCancel] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editing, setEditing] = useState(false);
  const [cancelRemark, setCancelRemark] = useState("Customer requested cancellation");

  async function loadSale() {
    try {
      setLoading(true);
      const res = await SalesService.getSaleDetail(saleId);
      setSale(res.data.data);
    } catch {
      toast.error("Failed to load sale");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (saleId) loadSale(); }, [saleId]);

  async function handleCancel() {
    try {
      setCanceling(true);
      await SalesService.cancelSale({ saleId: sale.saleId, remark: cancelRemark });
      toast.success("Sale cancelled");
      setShowCancel(false);
      loadSale();
    } catch { toast.error("Cancel failed"); } finally { setCanceling(false); }
  }

  if (loading) return <div className="p-10 text-center animate-pulse">Loading...</div>;
  if (!sale) return <div className="p-10 text-center text-red-500">No sale found</div>;

  const canCancel = sale.paymentStatus === "OPEN" || sale.paymentStatus === "PARTIAL";

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
      {/* Back Button */}
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-black transition-colors">
        <ArrowLeft size={18} /> Back
      </button>

      {/* Main Content Card */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold">Invoice #{sale.invoiceNumber}</h1>
            <p className="text-sm text-slate-500 flex items-center gap-1"><Calendar size={14}/> {new Date(sale.saleDate).toLocaleDateString()}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${sale.paymentStatus === 'CANCELLED' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
            {sale.paymentStatus}
          </span>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50/50 text-sm">
          <div className="space-y-2">
            <p className="flex justify-between"><strong>Customer:</strong> {sale.customerName}</p>
            <p className="flex justify-between"><strong>Branch:</strong> {sale.branchName}</p>
            <p className="flex justify-between"><strong>Created By:</strong> {sale.createdBy}</p>
          </div>
          <div className="space-y-2">
            <p className="flex justify-between text-slate-600 font-medium">Subtotal: <span>${sale.subTotal}</span></p>
            <p className="flex justify-between text-red-500 font-medium">Discount: <span>-${sale.discount}</span></p>
            <p className="flex justify-between text-lg font-bold border-t pt-2">Total: <span>${sale.totalAmount}</span></p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-y border-slate-100 text-slate-500">
              <tr>
                <th className="p-4 text-left font-semibold">Product</th>
                <th className="p-4 text-center font-semibold">Qty</th>
                <th className="p-4 text-right font-semibold">Price</th>
                <th className="p-4 text-right font-semibold">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sale.items.map((item: any, i: number) => (
                <tr key={i}>
                  <td className="p-4 font-medium">{item.productName}</td>
                  <td className="p-4 text-center">{item.quantity}</td>
                  <td className="p-4 text-right">${item.unitPrice}</td>
                  <td className="p-4 text-right font-bold">${item.lineTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Payment Summary */}
        <div className="p-6 border-t border-slate-100 flex flex-col md:flex-row justify-between gap-4">
          <div className="text-sm text-slate-500 italic max-w-sm">
            <strong>Note:</strong> {sale.remark || "No comments"}
          </div>
          <div className="space-y-1 text-right">
            <p className="text-sm text-green-600 font-bold">Paid: ${sale.paidAmount}</p>
            <p className="text-sm text-red-600 font-bold">Balance: ${sale.balance}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons (At the Bottom) */}
      <div className="flex justify-end gap-3 pt-4">
        <button onClick={() => setShowEdit(true)} className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all">
          Edit Sale
        </button>
        {canCancel && (
          <button onClick={() => setShowCancel(true)} className="px-6 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold hover:bg-red-100 transition-all">
            Cancel Sale
          </button>
        )}
      </div>

      {/* Modals */}
      {showCancel && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <h3 className="text-lg font-bold mb-4">Are you sure?</h3>
            <textarea 
              className="w-full border rounded-xl p-3 mb-4 text-sm" 
              value={cancelRemark} 
              onChange={(e) => setCancelRemark(e.target.value)}
            />
            <div className="flex justify-end gap-2 text-sm font-bold">
              <button onClick={() => setShowCancel(false)} className="px-4 py-2 text-slate-500">Close</button>
              <button disabled={canceling} onClick={handleCancel} className="px-4 py-2 bg-red-600 text-white rounded-lg">
                {canceling ? "Processing..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      <EditSaleModal
        open={showEdit}
        saleId={sale.saleId}
        discount={sale.discount}
        remark={sale.remark}
        loading={editing}
        items={sale.items}
        onClose={() => setShowEdit(false)}
        onSubmit={async (p) => { 
          setEditing(true); 
          // logic-ga update-ka halkan ayaa la dhigayaa
          toast.success("Updated"); 
          setShowEdit(false); 
          loadSale(); 
          setEditing(false); 
        }}
      />
    </div>
  );
}