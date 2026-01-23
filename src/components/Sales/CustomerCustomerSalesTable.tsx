"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import { SalesService } from "@/services/sales.service";
import toast from "react-hot-toast";
import CreditFilterModal from "./CustomerSalesFormModal";

/* Fix hydration issue */
const Select = dynamic(() => import("react-select"), { ssr: false });

/* =========================
   Types
========================= */
interface CustomerSalesDto {
  id: string;
  createdBy: string;
  name?: string;
  phone?: string;
  email?: string;
  customerType?: string;
  createdAt: string;
  branch: string;
  branchId: string;
}

interface ProductItemDto {
  id: string;
  name: string;
  sellPrice?: number;
  wholesalePrice?: number;
  unit: string;
}

interface ProductSale {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

/* =========================
   Component
========================= */
export default function CustomerSalesTable() {
  const [credits, setCredits] = useState<CustomerSalesDto[]>([]);
  const [products, setProducts] = useState<ProductItemDto[]>([]);
  const [productItems, setProductItems] = useState<ProductSale[]>([]);
  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerSalesDto | null>(null);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);

  /* 🔹 Walk-in toggle */
  const [isWalkIn, setIsWalkIn] = useState(false);

  const [filters, setFilters] = useState<{
    fromDate?: string;
    toDate?: string;
    phone?: string;
  }>({});

  /* =========================
     LOAD PRODUCTS
  ========================= */
  useEffect(() => {
    (async () => {
      try {
        const res = await SalesService.GetProductWithQnty();
        setProducts(res.data.data);
      } catch {
        toast.error("Failed to load products");
      }
    })();
  }, []);

  /* =========================
     LOAD CUSTOMERS
  ========================= */
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await SalesService.getCustomerAll(filters);
        setCredits(res.data.data);
      } catch {
        toast.error("Failed to load customers");
      } finally {
        setLoading(false);
      }
    })();
  }, [filters]);

  /* =========================
     ADD PRODUCT
  ========================= */
  const handleProductSelect = (option: any) => {
    if (!option) return;

    const selected = products.find((p) => p.id === option.value);
    if (!selected) return;

    if (productItems.some((i) => i.productId === selected.id)) {
      toast.error("Product already added");
      return;
    }

    setProductItems((prev) => [
      ...prev,
      {
        productId: selected.id,
        productName: selected.name,
        quantity: 1,
        unitPrice: selected.sellPrice ?? 0,
        lineTotal: selected.sellPrice ?? 0,
      },
    ]);
  };

  /* =========================
     UPDATE ITEM
  ========================= */
  const handleChangeItem = (
    index: number,
    field: "quantity" | "unitPrice",
    value: number
  ) => {
    const updated = [...productItems];

    updated[index] = {
      ...updated[index],
      [field]: value,
      lineTotal:
        field === "quantity"
          ? value * updated[index].unitPrice
          : updated[index].quantity * value,
    };

    setProductItems(updated);
  };

  /* =========================
     TOTALS
  ========================= */
  const subTotal = productItems.reduce((s, i) => s + i.lineTotal, 0);
  const grandTotal = Math.max(subTotal - discount, 0);

  /* Auto-fill paid amount */
  useEffect(() => {
    setPaidAmount(grandTotal);
  }, [grandTotal]);

  /* =========================
     SUBMIT
  ========================= */
  const handleSubmit = async () => {
    if (!selectedCustomer && !isWalkIn) {
      toast.error("Please select a customer or use Walk-in");
      return;
    }

    if (productItems.length === 0) {
      toast.error("Please add at least one product");
      return;
    }

    const payload = {
      sale: {
        customerId: isWalkIn ? null : selectedCustomer!.id,
        customerName: isWalkIn ? "Walk-in Customer" : selectedCustomer!.name,
        isWalkIn,
        branchId: selectedCustomer?.branchId,
        subTotal,
        discount,
        totalAmount: grandTotal,
        paidAmount: isWalkIn ? grandTotal : paidAmount,
        balance: isWalkIn ? 0 : grandTotal - paidAmount,
        paymentStatus: isWalkIn
          ? "PAID"
          : paidAmount >= grandTotal
          ? "PAID"
          : "PARTIAL",
        remark: "Sales remark",
      },
      items: productItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        lineTotal: i.lineTotal,
      })),
    };

    try {
      await SalesService.CreateSales(payload);
      toast.success("Sale created successfully");

      setProductItems([]);
      setDiscount(0);
      setPaidAmount(0);
      setSelectedCustomer(null);
      setIsWalkIn(false);
    } catch {
      toast.error("Failed to submit sale");
    }
  };

  /* =========================
     SEARCH
  ========================= */
  const filteredCredits = credits.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search)
  );

  /* =========================
     RENDER
  ========================= */
  return (
    <div className="w-full rounded-xl bg-white p-6 dark:bg-gray-900">
      <h2 className="mb-4 text-xl font-semibold">Create Sales</h2>

      {/* ===== Customer Actions ===== */}
      <div className="mb-4 flex justify-between items-center">
        <Input
          placeholder="Search customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
          disabled={isWalkIn}
        />

        <div className="flex gap-2">
     <Button
  size="sm"
  variant={isWalkIn ? "primary" : "outline"}
  onClick={() => {
    setIsWalkIn((prev) => !prev);
    setSelectedCustomer(null);
  }}
>
  {isWalkIn ? "Registered Customer" : "Walk-in Customer"}
</Button>


          <Button
            size="sm"
            onClick={() => setFilterOpen(true)}
            disabled={isWalkIn}
          >
            Filter
          </Button>
        </div>
      </div>

      {/* Walk-in badge */}
      {isWalkIn && (
        <div className="mb-3 rounded bg-green-50 p-3 text-sm font-medium">
          Walk-in Customer (Cash Sale)
        </div>
      )}

      {/* ================= CUSTOMER TABLE ================= */}
      {!isWalkIn && (
        <div className="mb-6 overflow-x-auto">
          <table className="w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-3 py-2 text-left">Name</th>
                <th className="px-3 py-2 text-left">Phone</th>
                <th className="px-3 py-2 text-left">Type</th>
                <th className="px-3 py-2 text-left">Branch</th>
                <th className="px-3 py-2 text-left">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-4 text-center">
                    Loading customers...
                  </td>
                </tr>
              ) : (
                filteredCredits.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedCustomer(c)}
                    className={`cursor-pointer border-t ${
                      selectedCustomer?.id === c.id
                        ? "bg-blue-100"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <td className="px-3 py-2 text-sm">{c.name}</td>
                    <td className="px-3 py-2 text-sm">{c.phone}</td>
                    <td className="px-3 py-2 text-sm">{c.customerType}</td>
                    <td className="px-3 py-2 text-sm">{c.branch}</td>
                    <td className="px-3 py-2 text-sm">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= PRODUCT SECTION ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="mb-2 font-medium">Select Product</h3>
          <Select
            options={products.map((p) => ({
              value: p.id,
              label: p.name,
            }))}
            onChange={handleProductSelect}
            placeholder="Search product"
          />
        </div>

        <div>
          <h3 className="mb-2 font-medium">Product Details</h3>
          <table className="w-full border">
            <thead className="bg-green-700">
              <tr>
                <th className="p-2 text-white text-sm">Name</th>
                <th className="p-2 text-white text-sm">Qty</th>
                <th className="p-2 text-white text-sm">Price</th>
                <th className="p-2 text-white text-sm">Total</th>
              </tr>
            </thead>
            <tbody>
              {productItems.map((item, index) => (
                <tr key={item.productId}>
                  <td className="p-2 text-sm">{item.productName}</td>
                  <td className="p-2">
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        handleChangeItem(index, "quantity", +e.target.value)
                      }
                    />
                  </td>
                  <td className="p-2">
                    <Input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) =>
                        handleChangeItem(index, "unitPrice", +e.target.value)
                      }
                    />
                  </td>
                  <td className="p-2 font-medium">{item.lineTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= SUMMARY ================= */}
      <div className="mt-6 flex justify-end">
        <div className="w-80 rounded-lg border p-4 bg-gray-50">
          <div className="grid grid-cols-2 mb-3">
            <span>Sub Total</span>
            <span className="text-right">{subTotal}</span>
          </div>

          <div className="grid grid-cols-2 mb-3">
            <span>Discount</span>
            <Input
              type="number"
              value={discount}
              onChange={(e) => setDiscount(+e.target.value)}
              className="w-28 ml-auto text-right"
            />
          </div>

          <div className="grid grid-cols-2 mb-3">
            <span>Paid Amount</span>
            <Input
              type="number"
              value={paidAmount}
              onChange={(e) => setPaidAmount(+e.target.value)}
              disabled={isWalkIn}
              className="w-28 ml-auto text-right"
            />
          </div>

          <div className="grid grid-cols-2 border-t pt-3 font-semibold">
            <span>Grand Total</span>
            <span className="text-right">{grandTotal}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <Button onClick={handleSubmit}>Submit Sale</Button>
      </div>

      <CreditFilterModal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={(f) => {
          setFilters(f);
          setFilterOpen(false);
        }}
      />
    </div>
  );
}
