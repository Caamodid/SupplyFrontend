"use client";

import React from "react";
import {
  DollarSign,
  Hammer,
  Truck,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Clock,
  Download,
} from "lucide-react";

export default function DashboardContent() {
  return (
    <div className="space-y-8 p-6 lg:p-8 bg-[#0f172a] min-h-screen text-white">

      {/* 1. STAT CARDS SECTION */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Sales"
          value="$124,500"
          icon={<DollarSign className="w-5 h-5" />}
          trend="up"
          trendValue="+12.5% vs last month"
          iconBg="bg-[#6366f1]/20"
          iconColor="text-[#818cf8]"
        />
        <StatCard
          title="Active Projects"
          value="12"
          icon={<Hammer className="w-5 h-5" />}
          trend="down"
          trendValue="-2.1% week over week"
          iconBg="bg-[#6366f1]/20"
          iconColor="text-[#818cf8]"
        />
        <StatCard
          title="Pending Deliveries"
          value="48"
          icon={<Truck className="w-5 h-5" />}
          trend="neutral"
          trendValue="8 priority dispatch"
          iconBg="bg-[#6366f1]/20"
          iconColor="text-[#818cf8]"
        />
        <StatCard
          title="Stock Alerts"
          value="5"
          icon={<AlertTriangle className="w-5 h-5" />}
          trend="warning"
          trendValue="CRITICAL RE-ORDER REQUIRED"
          iconBg="bg-[#f59e0b]/20"
          iconColor="text-[#f59e0b]"
        />
      </div>

      {/* 2. CHART SECTION */}
      <div className="relative w-full h-[220px] sm:h-[280px] lg:h-[310px] bg-[#1e293b] p-6 rounded-xl border border-[#334155]">
        <svg
          viewBox="0 0 1200 320"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full p-6"
        >
          <defs>
            <linearGradient id="barGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.1" />
            </linearGradient>
          </defs>

          {/* Bars */}
          {[
            120, 160, 220, 180, 140, 200,
            260, 240, 280, 300, 260, 210,
          ].map((value, index) => (
            <rect
              key={index}
              x={index * 90 + 40}
              y={320 - value}
              width="50"
              height={value}
              rx="6"
              fill="url(#barGradient)"
            />
          ))}
        </svg>

        {/* X-Axis Labels */}
        <div className="absolute bottom-2 left-0 w-full flex justify-between text-[10px] font-bold text-slate-500 uppercase px-10">
          {[
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
          ].map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </div>


      {/* 3. RECENT ORDERS TABLE */}
      <div className="bg-[#1e293b] rounded-xl border border-[#334155] shadow-lg overflow-hidden">
        <div className="p-6 border-b border-[#334155] flex justify-between items-center">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">Recent Orders</h2>
          <button className="text-[#818cf8] text-xs font-bold flex items-center gap-1 hover:text-white transition-all">
            EXPORT CSV <Download className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0f172a]/50 text-[10px] uppercase tracking-widest font-bold text-slate-400">
                <th className="px-6 py-4 border-b border-[#334155]">Order ID</th>
                <th className="px-6 py-4 border-b border-[#334155]">Customer</th>
                <th className="px-6 py-4 border-b border-[#334155]">Status</th>
                <th className="px-6 py-4 border-b border-[#334155] text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              <OrderRow id="#ORD-99201" customer="BuildTech Solutions" status="Shipped" amount="$12,450.00" statusColor="text-[#10b981] bg-[#10b981]/10 border-[#10b981]/20" />
              <OrderRow id="#ORD-99185" customer="Skyline Architecture" status="Processing" amount="$8,200.00" statusColor="text-[#f59e0b] bg-[#f59e0b]/10 border-[#f59e0b]/20" />
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function StatCard({ title, value, icon, trend, trendValue, iconBg, iconColor }: any) {
  return (
    <div className="bg-[#1e293b] p-6 rounded-xl border border-[#334155] shadow-md flex flex-col justify-between min-h-[150px] hover:border-[#475569] transition-colors">
      <div className="flex justify-between items-start">
        <p className="text-sm font-medium text-slate-400">{title}</p>
        <div className={`p-2 rounded-lg ${iconBg} ${iconColor}`}>
          {icon}
        </div>
      </div>
      <div>
        <h3 className="text-3xl font-bold mt-2 text-white">{value}</h3>
        <div className="mt-2 flex items-center gap-1 text-[10px] font-bold">
          {trend === "up" && <TrendingUp className="w-3 h-3 text-[#10b981]" />}
          {trend === "down" && <TrendingDown className="w-3 h-3 text-[#ef4444]" />}
          {trend === "neutral" && <Clock className="w-3 h-3 text-[#818cf8]" />}
          <span className={`${trend === "up" || trend === "neutral" ? "text-[#10b981]" : trend === "warning" ? "text-[#f59e0b]" : "text-[#ef4444] uppercase"}`}>
            {trendValue}
          </span>
        </div>
      </div>
    </div>
  );
}

function OrderRow({ id, customer, status, amount, statusColor }: any) {
  return (
    <tr className="hover:bg-[#334155]/30 transition-colors border-b border-[#334155]/50">
      <td className="px-6 py-4 font-mono text-xs text-slate-400">{id}</td>
      <td className="px-6 py-4 font-medium text-slate-200">{customer}</td>
      <td className="px-6 py-4">
        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${statusColor}`}>
          {status}
        </span>
      </td>
      <td className="px-6 py-4 text-right font-bold text-white">{amount}</td>
    </tr>
  );
}