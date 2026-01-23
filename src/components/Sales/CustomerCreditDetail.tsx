"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { SalesService } from "@/services/sales.service";
import toast from "react-hot-toast";
import Button from "@/components/ui/button/Button";
import { 
  ArrowLeft, 
  User, 
  Phone, 
  CreditCard, 
  Calendar, 
  FileText,
  UserCheck
} from "lucide-react"; // Waxaad u baahan tahay 'lucide-react' icons

/* =========================
   Types
========================= */
interface Sale {
  saleId: string;
  invoiceNumber: string;
  saleDate: string;
  totalAmount: number;
  paidAmount: number;
  balance: number;
  paymentStatus: string;
}

interface CustomerCreditDetail {
  customerId: string;
  customerName: string;
  customerPhone: string;
  createBy: string;
  totalCredit: number;
  sales: Sale[];
}

export default function CustomerCreditDetail() {
  const router = useRouter();
  const params = useParams();
  const customerId = params.customerId as string;

  const [creditDetail, setCreditDetail] = useState<CustomerCreditDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!customerId) return;

    const loadCustomerCreditDetail = async () => {
      try {
        const res = await SalesService.getCustomerCreditDetail(customerId);
        setCreditDetail(res.data.data);
      } catch (error) {
        toast.error("Failed to load customer credit details");
      } finally {
        setLoading(false);
      }
    };

    loadCustomerCreditDetail();
  }, [customerId]);

  if (loading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center space-y-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
        <p className="text-gray-500 animate-pulse font-medium">Loading credit data...</p>
      </div>
    );
  }

  if (!creditDetail) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="bg-gray-100 p-4 rounded-full mb-4">
          <User className="w-12 h-12 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold">No Details Found</h3>
        <p className="text-gray-500 mb-6">We couldn't find any credit record for this customer.</p>
        <Button onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <button 
            onClick={() => router.back()}
            className="flex items-center text-sm text-blue-600 hover:text-blue-800 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to List
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Customer Statement
          </h1>
        </div>
        <div className="flex gap-2">
           <Button className="bg-blue-600 hover:bg-blue-700 text-white">
             Receive Payment
           </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={<User className="text-blue-600" />} 
          label="Customer Name" 
          value={creditDetail.customerName} 
        />
        <StatCard 
          icon={<Phone className="text-green-600" />} 
          label="Phone Number" 
          value={creditDetail.customerPhone} 
        />
        <StatCard 
          icon={<UserCheck className="text-purple-600" />} 
          label="Created By" 
          value={creditDetail.createBy} 
        />
        <StatCard 
          icon={<CreditCard className="text-red-600" />} 
          label="Total Balance Due" 
          value={`$${creditDetail.totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
          highlight
        />
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <h3 className="font-bold text-gray-800 dark:text-white">Transaction History</h3>
          <span className="text-xs bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full text-gray-500 font-medium">
            {creditDetail.sales.length} Invoices
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-800/50 text-gray-500 uppercase text-[11px] font-bold tracking-wider">
                <th className="px-6 py-4 text-left">Invoice</th>
                <th className="px-6 py-4 text-left">Date</th>
                <th className="px-6 py-4 text-right">Total</th>
                <th className="px-6 py-4 text-right">Paid</th>
                <th className="px-6 py-4 text-right">Balance</th>
                <th className="px-6 py-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
              {creditDetail.sales.map((sale) => (
                <tr key={sale.saleId} className="hover:bg-gray-50/80 dark:hover:bg-gray-800/80 transition-colors group">
                  <td className="px-6 py-4 font-medium text-blue-600">
                    #{sale.invoiceNumber}
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                    <div className="flex items-center">
                      <Calendar className="w-3.5 h-3.5 mr-2 text-gray-400" />
                      {new Date(sale.saleDate).toLocaleDateString("en-CA")}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-gray-900 dark:text-white">
                    ${sale.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right text-green-600 font-medium">
                    ${sale.paidAmount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-red-600">
                    ${sale.balance.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <StatusBadge status={sale.paymentStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* =========================
   Helper Components
========================= */

function StatCard({ icon, label, value, highlight = false }: any) {
  return (
    <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
      <div className="flex items-center space-x-3 mb-3">
        <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
          {icon}
        </div>
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-xl font-bold truncate ${highlight ? "text-red-600" : "text-gray-900 dark:text-white"}`}>
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    PAID: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    PARTIAL: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    OPEN: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };

  return (
    <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-tight ${styles[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}