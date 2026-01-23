import type { Metadata } from "next";
import DashboardContent from "@/components/dashboard/DashboardContent";
// import NotificationsCard from "@/components/dashboard/NotificationsCard";

export const metadata: Metadata = {
  title: "E-commerce Dashboard | TailAdmin",
  description: "Dashboard overview",
};

export default function Ecommerce() {
  return (
    <div className="grid grid-cols-12 gap-1 md:gap-6">
      {/* LEFT (7 columns) */}
      <div className="col-span-12 xl:col-span-12 2xl:col-span-9 space-y-6">
        <DashboardContent />
      </div>
    </div>
  );
}
