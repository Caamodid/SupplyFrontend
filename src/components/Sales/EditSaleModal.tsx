"use client";

import { useState } from "react";
import { X, Package, Tag, MessageSquare, Save, ChevronRight } from "lucide-react";

interface EditItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

interface Props {
  open: boolean;
  saleId: string;
  discount: number;
  remark?: string;
  items: EditItem[];
  loading: boolean;
  onClose: () => void;
  onSubmit: (payload: any) => void;
}

export default function EditSaleModal({
  open,
  saleId,
  discount,
  remark,
  items,
  loading,
  onClose,
  onSubmit,
}: Props) {
  const [localDiscount, setLocalDiscount] = useState(discount);
  const [localRemark, setLocalRemark] = useState(remark ?? "");
  const [localItems, setLocalItems] = useState(items);

  if (!open) return null;

  const updateItem = (index: number, key: string, value: number) => {
    const updated = [...localItems];
    updated[index] = { ...updated[index], [key]: value };
    setLocalItems(updated);
  };

  const calculateTotal = () => {
    const subtotal = localItems.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);
    return subtotal - localDiscount;
  };

  const submit = () => {
    const payload = {
      saleId,
      discount: localDiscount,
      remark: localRemark,
      items: localItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        lineTotal: i.quantity * i.unitPrice,
      })),
    };
    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-600" />
              Edit Sale Order
            </h3>
            <p className="text-xs text-slate-500 mt-1">Order ID: #{saleId.slice(-6).toUpperCase()}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">

          {/* Items Table */}
          <div className="mb-8 overflow-hidden border border-slate-100 dark:border-slate-800 rounded-xl">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/50">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Product</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Qty</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {localItems.map((item, i) => (
                  <tr key={item.productId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="py-4 px-4 font-medium text-slate-700 dark:text-slate-200">
                      {item.productName}
                    </td>
                    <td className="py-4 px-4">
                      <input
                        type="number"
                        className="w-16 mx-auto block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-center focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        value={item.quantity}
                        onChange={(e) => updateItem(i, "quantity", Number(e.target.value))}
                      />
                    </td>
                    <td className="py-4 px-4">
                      <input
                        type="number"
                        className="w-24 ml-auto block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-right focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        value={item.unitPrice}
                        onChange={(e) => updateItem(i, "unitPrice", Number(e.target.value))}
                      />
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-slate-900 dark:text-white">
                      ${(item.quantity * item.unitPrice).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Form */}
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  <Tag className="w-4 h-4 text-blue-500" />
                  Discount Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                  <input
                    type="number"
                    value={localDiscount}
                    onChange={(e) => setLocalDiscount(Number(e.target.value))}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-8 pr-4 py-2.5 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                  Notes / Remark
                </label>
                <textarea
                  value={localRemark}
                  onChange={(e) => setLocalRemark(e.target.value)}
                  className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 min-h-[100px] focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all resize-none"
                  placeholder="Enter any additional information..."
                />
              </div>
            </div>

            {/* Right Column: Summary */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 h-fit space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Order Summary</h4>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  ${(calculateTotal() + localDiscount).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Discount</span>
                <span className="font-medium text-rose-500">-${localDiscount.toLocaleString()}</span>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex justify-between items-end">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Total Payable</span>
                <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                  ${calculateTotal().toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            Discard
          </button>
          <button
            disabled={loading}
            onClick={submit}
            className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}