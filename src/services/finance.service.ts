// services/company.service.ts
import api from "./api";
import { BranchFormData } from "@/components/Company/BranchFormModal";
import {  CategoryFormData } from "@/components/Company/CategoryFormModal";
import {  CategoryTypeFormDataType } from "@/components/Company/CategoryTypeFormModal";
import {  StockFormData } from "@/components/Inventory/StockFormModal";

import {  StockTransferFormData } from "@/components/Inventory/StockTransferkFormModal";
import {  ExpensesTypeFormData } from "@/components/Finance/ExpensesTypeFormModal";
import {  ExpensesFormData } from "@/components/Finance/ExpensesFormModal";



export const FinanceService = {

            // CREATE BRANCH (JSON)
  CreateExpensesTypeAsyn(data: ExpensesTypeFormData) {
    return api.post("/Financial/create-expense-category", data);
  },

   getExpensesSummary(filters?: any) {
  return api.post("Financial/expense-breakdown", null, {
    params: filters,
  });
},

   getIncomeSummary(filters?: any) {
  return api.post("Financial/revenue-breakdown", null, {
    params: filters,
  });
},

   getIncomeStatement(filters?: any) {
  return api.post("Financial/reports/income-statement", null, {
    params: filters,
  });
},


              // CREATE BRANCH (JSON)
  CreateExpensesAsyn(data: ExpensesFormData) {
    return api.post("/Financial/create-expense", data);
  },

       getAllCustomers() {
    return api.get("/Customer/customer-lists");
  },



getCustomerAll(filters?: any) {
  return api.get("/Customer/customer-lists", {
    params: filters, // send filters as query parameters
  });
},


   // UPDATE BRANCH (JSON)
  updateExpensesType(id: string, data: ExpensesTypeFormData) {
    //alert("service hit");
    return api.put(`/Customer/edit-customer/${id}`, data);
  },



   getAllExpensesType() {
    return api.get("/Financial/expensesTypes");
  },

     getAllExpenses() {
    return api.get("/Financial/expenses");
  },

    // DELETE
  deleteCustomer(id: string) {
    return api.delete(`/Customer/delete-customer/${id}`);
  },



              // CREATE BRANCH (JSON)









};
