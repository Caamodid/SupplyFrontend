// services/company.service.ts
import api from "./api";
import { BranchFormData } from "@/components/Company/BranchFormModal";
import {  CategoryFormData } from "@/components/Company/CategoryFormModal";
import {  CategoryTypeFormDataType } from "@/components/Company/CategoryTypeFormModal";
import {  StockFormData } from "@/components/Inventory/StockFormModal";

import {  StockTransferFormData } from "@/components/Inventory/StockTransferkFormModal";
import {  CustomerFormData } from "@/components/Sales//CustomerFormModal";

// Define the type for the sales payload
interface ProductSale {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}


// =======================
// Payment payload type
// =======================
interface PayCustomerRemainingPayload {
  customerId: string;
  amount: number;
  remark?: string;
}


interface SalePayload {
  sale: {
    customerId?: string | null;   // ✅ FIX
    customerName?: string;        // ✅ optional
    isWalkIn?: boolean;           // ✅ optional flag
    branchId?: string;
    subTotal: number;
    discount: number;
    paidAmount: number;
    totalAmount: number;
    balance: number;
    paymentStatus: string;
    remark: string;
  };
  items: ProductSale[];
}


export const SalesService = {

     getAllStocks() {
    return api.get("/Product/stock-list");
  },

       getproduct() {
    return api.get("/Product/products");
  },


      // CREATE BRANCH (JSON)
  CreateStockAsync(data: StockFormData) {
    return api.post("/Product/create-ReceiveStockAsync", data);
  },



        // CREATE BRANCH (JSON)
  CreateStockTransfrerAsyn(data: StockTransferFormData) {
    return api.post("/Product/create-StockTransfer", data);
  },


            // CREATE BRANCH (JSON)
  CreateCustomerAsyn(data: CustomerFormData) {
    return api.post("/Customer/create-customer", data);
  },

       getAllCustomers() {
    return api.get("/Customer/customer-lists");
  },




  getSaleDetail(saleId: string) {
  return api.post(`/Customer/SaleDetail/${saleId}`);
}
,

// services/sales.service.ts
cancelSale(data: { saleId: string; remark: string }) {
  return api.post("/Customer/cancel-sale", data);
},

 getAllSales() {
    return api.post("/Customer/sales-lists");
  },

    getCustomerCreditDetail(customerId: string) {
      alert("service hit");
  return api.post(`/Customer/credits-detail/${customerId}`);
},


 getCustomerCredits(filters?: any) {
  return api.post("/Customer/customer-credits", null, {
    params: filters,
  });
},


 getCustomerInvoice(filters?: any) {
  return api.post("/Customer/invoice-lists", null, {
    params: filters,
  });
},


getCustomerAll(filters?: any) {
  return api.get("/Customer/customer-lists", {
    params: filters, // send filters as query parameters
  });
},



   // UPDATE BRANCH (JSON)
  updateCustomer(id: string, data: CustomerFormData) {
    //alert("service hit");
    return api.put(`/Customer/edit-customer/${id}`, data);
  },

   GetProductWithQnty() {
    return api.get("/Product/products-qnty");
  },

    // DELETE
  deleteCustomer(id: string) {
    return api.delete(`/Customer/delete-customer/${id}`);
  },



              // CREATE BRANCH (JSON)
CreateSales(data: SalePayload) {
  return api.post("/Customer/create-sales", data); // Correct API endpoint
}
,



payCustomerRemaining(data: PayCustomerRemainingPayload) {
  return api.post("/Customer/paid-remaining", data);
}





};
