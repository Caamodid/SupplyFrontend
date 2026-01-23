"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/button/Button";
import { FinanceService } from "@/services/finance.service";
import toast from "react-hot-toast";
import IncomeStatementFilterModal from "./IncomeStatementFormModal";

/* =========================
   TYPES (MATCH BACKEND)
========================= */
interface LineItem {
  name: string;
  amount: number;
}

interface IncomeStatement {
  period: {
    from: string;
    to: string;
  };
  revenue: {
    title: string;
    lines: LineItem[];
    total: number;
  };
  costOfGoodsSold: {
    title: string;
    lines: LineItem[];
    total: number;
  };
  grossProfit: {
    title: string;
    amount: number;
  };
  operatingExpenses: {
    title: string;
    lines: LineItem[];
    total: number;
  };
  netProfit: {
    title: string;
    amount: number;
  };
}

export default function IncomeStatementView() {
  const [data, setData] = useState<IncomeStatement | null>(null);
  const [loading, setLoading] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const [filters, setFilters] = useState<{
    fromDate?: string;
    toDate?: string;
  }>({});

  /* =========================
      LOAD DATA
  ========================= */
  async function load() {
    setLoading(true);
    try {
      const res = await FinanceService.getIncomeStatement(filters);
      setData(res.data.data);
    } catch {
      toast.error("Failed to load income statement");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [filters]);

  // Loading State - UI updated slightly for centered clearer loading
  if (loading || !data) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 text-gray-500">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
          <span>Loading income statement...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-gray-200/50 dark:border-gray-800 dark:bg-gray-900 dark:shadow-none">
      {/* Header Section */}
      <div className="border-b border-gray-100 bg-gray-50/50 px-8 py-6 dark:border-gray-800 dark:bg-gray-800/50">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              Income Statement
            </h2>
            <p className="mt-1 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span className="inline-block h-2 w-2 rounded-full bg-green-500"></span>
              Period:{" "}
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {new Date(data.period.from).toLocaleDateString()}
              </span>
              {" – "}
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {new Date(data.period.to).toLocaleDateString()}
              </span>
            </p>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setFilterOpen(true)}
            className="flex items-center gap-2 border-gray-300 bg-white shadow-sm hover:bg-gray-50"
          >
            <span className="text-gray-500">🔍</span> Filter
          </Button>
        </div>
      </div>

      {/* STATEMENT BODY */}
      <div className="space-y-8 px-8 py-8">

        {/* REVENUE */}
        <Section title={data.revenue.title} color="blue">
          {data.revenue.lines.map((l, i) => (
            <Row key={i} label={l.name} value={l.amount} />
          ))}
          <TotalRow label="Total Revenue" value={data.revenue.total} positive />
        </Section>

        {/* COGS */}
        <Section title={data.costOfGoodsSold.title} color="gray">
          {data.costOfGoodsSold.lines.map((l, i) => (
            <Row key={i} label={l.name} value={-l.amount} isExpense />
          ))}
        

        <TotalRow
          label="Total COGS"
          value={-data.costOfGoodsSold.total}
          isExpense
        />
      </Section>

      {/* GROSS PROFIT - Key Metric */}
      <div className="my-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
        <TotalRow
          label={data.grossProfit.title}
          value={data.grossProfit.amount}
          size="lg"
          strong
        />
      </div>

      {/* OPERATING EXPENSES */}
      <Section title={data.operatingExpenses.title} color="red">
        {data.operatingExpenses.lines.map((l, i) => (
          <Row key={i} label={l.name} value={-l.amount} isExpense />
        ))}
        <TotalRow
          label="Total Operating Expenses"
          value={-data.operatingExpenses.total}
          isExpense
        />
      </Section>

      {/* NET PROFIT - Final Result */}
      <div className="mt-8 rounded-xl border border-green-100 bg-green-50 p-6 dark:border-green-900/30 dark:bg-green-900/10">
        <TotalRow
          label={data.netProfit.title}
          value={data.netProfit.amount}
          strong
          highlight
          size="xl"
        />
      </div>
    </div>

      {/* FILTER MODAL */ }
  <IncomeStatementFilterModal
    open={filterOpen}
    onClose={() => setFilterOpen(false)}
    onApply={(f) => {
      setFilters(f);
      setFilterOpen(false);
    }}
  />
    </div >
  );
}

/* =========================
   SMALL UI HELPERS (Refined)
========================= */

function Section({
  title,
  children,
  color = "gray"
}: {
  title: string;
  children: React.ReactNode;
  color?: "blue" | "red" | "orange" | "gray";
}) {
  const colorClasses = {
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    red: "text-red-600 bg-red-50 border-red-100",
    orange: "text-orange-600 bg-orange-50 border-orange-100",
    gray: "text-gray-600 bg-gray-50 border-gray-100",
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
        <h3 className={`text-xs font-bold uppercase tracking-wider text-gray-500`}>
          {title}
        </h3>
      </div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Row({
  label,
  value,
  isExpense
}: {
  label: string;
  value: number;
  isExpense?: boolean;
}) {
  return (
    <div className="group flex justify-between rounded-md px-2 py-2 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800">
      <span className="text-sm text-gray-600 dark:text-gray-300">{label}</span>
      <span className={`font-mono text-sm font-medium tabular-nums ${isExpense ? 'text-red-950' : 'text-gray-900 dark:text-gray-100'}`}>
        {value.toLocaleString()}
      </span>
    </div>
  );
}

function TotalRow({
  label,
  value,
  strong,
  highlight,
  isExpense,
  positive,
  size = "md"
}: {
  label: string;
  value: number;
  strong?: boolean;
  highlight?: boolean;
  isExpense?: boolean;
  positive?: boolean;
  size?: "md" | "lg" | "xl";
}) {
  const sizeClasses = {
    md: "text-sm py-2 border-t border-gray-200 mt-2",
    lg: "text-base py-1",
    xl: "text-xl",
  };

  const textColor = highlight
    ? "text-green-700 dark:text-green-400"
    : isExpense
      ? "text-red-600"
      : positive
        ? "text-blue-600"
        : "text-gray-900 dark:text-white";

  return (
    <div
      className={`flex justify-between items-center ${sizeClasses[size]} ${strong ? "font-bold" : "font-medium"
        } ${textColor}`}
    >
      <span>{label}</span>
      <span className="font-mono tabular-nums tracking-tight">
        {value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </span>
    </div>
  );
}