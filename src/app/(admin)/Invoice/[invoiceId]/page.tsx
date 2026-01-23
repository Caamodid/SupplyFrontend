"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { 
  Printer, 
  Download, 
  Share2, 
  User, 
  Construction, 
  Contrast,
  Calendar,
  FileText,
  MapPin,
  Phone
} from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { SalesService } from "@/services/sales.service";
import toast from "react-hot-toast";

/* =========================
   Types
========================= */
interface SaleItem {
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface SaleDetail {
  invoiceNumber: string;
  customerName: string;
  branchName: string;
  subTotal: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  balance: number;
  paymentStatus: string;
  remark?: string;
  saleDate: string;
  createdBy: string;
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  items: SaleItem[];
}

export default function InvoicePage() {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [sale, setSale] = useState<SaleDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const pdfRef = useRef<HTMLDivElement>(null);

  /* =========================
     LOAD INVOICE DATA
  ========================= */
  useEffect(() => {
    async function loadInvoice() {
      try {
        setLoading(true);
        const res = await SalesService.getSaleDetail(invoiceId);
        setSale(res.data.data);
      } catch (error) {
        toast.error("Wuu ku guuldareystay soo dejinta invoice-ka");
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    if (invoiceId) loadInvoice();
  }, [invoiceId]);

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark");
  };

  // Download PDF Function
  const downloadPdf = async () => {
    // 1. Hubi in xogta iyo sawirka diyaar yihiin
    if (!pdfRef.current || !sale) {
      toast.error("Fadlan sug inta invoice-ka laga soo rarayo");
      return;
    }
    
    try {
      toast.loading("PDF-ka ayaa la diyaarinayaa...", { id: "pdf-status" });
      
      // 2. U bedel HTML-ka sawir (Canvas)
      const canvas = await html2canvas(pdfRef.current, { 
        scale: 3, // Tayada sawirka kor u qaad (3 waa heer sare)
        useCORS: true, // Haddii sawiro dibadda ah jiraan
        logging: false,
        backgroundColor: isDarkMode ? "#1a2e2b" : "#ffffff"
      });
      
      // 3. Diyaari sawirka data-kiisa
      const imgData = canvas.toDataURL("image/png");
      // 4. Samee dokumenti PDF ah (A4 size)
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      // 5. Xisaabi cabbirka sawirka si uu ugu fadhiisto bogga A4
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      // 6. Ku dar sawirka PDF-ka
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

      // 7. Save-garee file-ka
      pdf.save(`Invoice-${sale.invoiceNumber}.pdf`);
      
      toast.success("Invoice-ka waa la soo dejiyay", { id: "pdf-status" });
    } catch (error) {
      console.error("PDF Error:", error);
      toast.error("Wuu ku guuldareystay soo dejinta PDF-ka", { id: "pdf-status" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f5f6f8] dark:bg-[#0f1323]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#607AFB]"></div>
      </div>
    );
  }

  if (!sale) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-500 font-bold text-xl">Invoice lama helin!</p>
      </div>
    );
  }

  return (
    <div className="bg-[#f5f6f8] dark:bg-[#0f1323] min-h-screen font-sans transition-colors duration-300 py-8 px-4 md:px-8">
      
      {/* ================= Toolbar / Action Bar ================= */}
      <div className="flex flex-col w-full max-w-[960px] mx-auto no-print mb-4">
        <div className="flex justify-between items-center bg-white dark:bg-[#1a2e2b] rounded-lg shadow-sm px-6 py-3 border border-[#dce5e3] dark:border-[#2d4541]">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#607AFB]/10 text-[#607AFB]">
              <Construction size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold dark:text-white">Invoice Management</h2>
              <p className="text-xs text-[#658680]">{sale.companyName}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="p-2 text-[#121716] dark:text-white hover:bg-gray-100 dark:hover:bg-[#607AFB]/20 rounded-lg transition-colors">
              <Printer size={20} />
            </button>
            <button onClick={downloadPdf} className="p-2 text-[#121716] dark:text-white hover:bg-gray-100 dark:hover:bg-[#607AFB]/20 rounded-lg transition-colors">
              <Download size={20} />
            </button>
            <button className="p-2 text-[#121716] dark:text-white hover:bg-gray-100 dark:hover:bg-[#607AFB]/20 rounded-lg transition-colors">
              <Share2 size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* ================= Main Invoice Document ================= */}
      <div 
        ref={pdfRef}
        className="layout-content-container flex flex-col w-full max-w-[960px] mx-auto bg-white dark:bg-[#1a2e2b] shadow-xl rounded-lg overflow-hidden border border-[#dce5e3] dark:border-[#2d4541] print:shadow-none print:border-gray-200"
      >
        {/* Header Section */}
        <div className="flex flex-wrap justify-between gap-6 p-8 border-b border-[#dce5e3] dark:border-[#2d4541]">
          <div className="flex min-w-72 flex-col gap-2">
            <p className="text-[#607AFB] text-4xl font-black tracking uppercase">Sales Invoice</p>
            <div className="flex items-center gap-2">
              <div className="h-1 w-12 bg-[#607AFB]"></div>
              <p className="text-[#658680] dark:text-gray-400 text-lg font-semibold text-nowrap">{sale.companyName}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-3">
            <div className="px-4 py-1.5 bg-[#607AFB] text-white text-xs font-bold uppercase tracking-widest rounded">
              Status: {sale.paymentStatus}
            </div>
            <div className="text-right">
              <p className="text-[#658680] dark:text-gray-400 text-xs font-medium uppercase">Invoice Number</p>
              <p className="text-[#121716] dark:text-white text-lg font-bold">{sale.invoiceNumber}</p>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Bill To */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-[#607AFB]/20 pb-2">
              <User size={18} className="text-[#607AFB]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#607AFB]">Bill To</h3>
            </div>
            <div className="space-y-1">
              <p className="text-[#121716] dark:text-white text-base font-bold">{sale.customerName}</p>
              <p className="text-[#658680] dark:text-gray-400 text-sm leading-relaxed max-w-[280px]">
                {sale.companyAddress}
              </p>
              <p className="text-[#121716] dark:text-white text-sm pt-2">
                <span className="text-[#658680] dark:text-gray-400 font-medium">Phone:</span> {sale.companyPhone}
              </p>
            </div>
          </div>

          {/* Invoice Details */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-[#607AFB]/20 pb-2">
              <Calendar size={18} className="text-[#607AFB]" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#607AFB]">Details</h3>
            </div>
            <div className="grid grid-cols-2 gap-y-2">
              <p className="text-xs font-medium text-[#658680] uppercase">Issue Date:</p>
              <p className="text-xs font-bold text-[#121716] dark:text-white">{new Date(sale.saleDate).toLocaleDateString()}</p>
              <p className="text-xs font-medium text-[#658680] uppercase">Branch:</p>
              <p className="text-xs font-bold text-[#121716] dark:text-white">{sale.branchName}</p>
              <p className="text-xs font-medium text-[#658680] uppercase">Created By:</p>
              <p className="text-xs font-bold text-[#121716] dark:text-white">{sale.createdBy}</p>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className="px-8 py-4">
          <div className="overflow-hidden rounded-lg border border-[#dce5e3] dark:border-[#2d4541]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#607AFB]/5 dark:bg-[#607AFB]/10">
                  <th className="px-6 py-4 text-[#121716] dark:text-white text-xs font-bold uppercase tracking-wider w-16">#</th>
                  <th className="px-6 py-4 text-[#121716] dark:text-white text-xs font-bold uppercase tracking-wider">Product Description</th>
                  <th className="px-6 py-4 text-[#121716] dark:text-white text-xs font-bold uppercase tracking-wider text-center">Qty</th>
                  <th className="px-6 py-4 text-[#121716] dark:text-white text-xs font-bold uppercase tracking-wider text-right">Unit Price</th>
                  <th className="px-6 py-4 text-[#121716] dark:text-white text-xs font-bold uppercase tracking-wider text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dce5e3] dark:divide-[#2d4541]">
                {sale.items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-[#607AFB]/5 transition-colors">
                    <td className="px-6 py-5 text-[#658680] dark:text-gray-400 text-sm font-medium">{String(idx + 1).padStart(2, '0')}</td>
                    <td className="px-6 py-5">
                      <p className="text-[#121716] dark:text-white text-sm font-bold capitalize">{item.productName}</p>
                      <p className="text-[#658680] dark:text-gray-400 text-xs">Standard product</p>
                    </td>
                    <td className="px-6 py-5 text-[#658680] dark:text-gray-400 text-sm font-medium text-center">{item.quantity}</td>
                    <td className="px-6 py-5 text-[#658680] dark:text-gray-400 text-sm font-medium text-right">${item.unitPrice.toFixed(2)}</td>
                    <td className="px-6 py-5 text-[#607AFB] dark:text-white text-sm font-bold text-right">${item.lineTotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Section */}
        <div className="p-8 flex flex-col md:flex-row justify-between gap-8 mt-4">
          <div className="flex-1 flex flex-col justify-end pb-2">
            <div className="p-4 rounded bg-[#f5f6f8] dark:bg-[#607AFB]/10 border-l-4 border-[#607AFB]">
              <p className="text-[#121716] dark:text-white text-sm font-bold">Thank you for your business!</p>
              <p className="text-[#658680] dark:text-gray-400 text-xs mt-1">Remark: {sale.remark || "No additional notes."}</p>
            </div>
          </div>
          <div className="w-full md:w-80 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#658680] dark:text-gray-400 font-medium">Subtotal</span>
              <span className="text-[#121716] dark:text-white font-semibold">${sale.subTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm text-gray-400">
              <span className="font-medium">Discount</span>
              <span className="font-semibold">${sale.discount.toFixed(2)}</span>
            </div>
            <div className="h-px bg-[#dce5e3] dark:bg-[#2d4541] w-full my-1"></div>
            <div className="flex justify-between items-center py-2">
              <span className="text-[#607AFB] text-base font-bold uppercase tracking-tight">Total Amount</span>
              <span className="text-[#607AFB] text-xl font-black">${sale.totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#658680] dark:text-gray-400 font-medium">Amount Paid</span>
              <span className="text-green-600 font-bold">-${sale.paidAmount.toFixed(2)}</span>
            </div>
            <div className="h-px bg-[#607AFB]/20 w-full my-1"></div>
            <div className="flex justify-between items-center bg-[#607AFB]/10 dark:bg-[#607AFB]/20 px-4 py-2 rounded">
              <span className="text-[#121716] dark:text-white text-xs font-bold uppercase tracking-widest">Balance Due</span>
              <span className="text-[#121716] dark:text-white text-lg font-black">${sale.balance.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-[#dce5e3] dark:border-[#2d4541] bg-gray-50 dark:bg-[#607AFB]/5 text-center">
          <p className="text-[10px] text-[#658680] dark:text-gray-500 uppercase tracking-widest leading-loose">
            {sale.companyName} • {sale.companyAddress} • Phone: {sale.companyPhone}<br/>
            Generated by Tawakal ERP System on {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Floating Theme Toggle */}
      <button 
        onClick={toggleDarkMode}
        className="fixed bottom-6 right-6 no-print h-12 w-12 rounded-full bg-[#607AFB] text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
      >
        <Contrast size={24} />
      </button>

    </div>
  );
}