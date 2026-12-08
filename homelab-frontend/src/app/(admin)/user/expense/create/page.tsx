import React from "react";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import ExpenseForm from "./expenseForm";
import { getAllExpenseCategories } from "@/api-services/expense-category/getAllExpenseCategories";

export default async function CreateExpense() {
  const user = await getUserServer();

  const allowedRoles = new Set(["super_admin", "admin", "account_admin"]);
  if (!allowedRoles.has(user!?.role)) {
    redirect("/");
  }

  const { data: expenseCategories } = await getAllExpenseCategories(
    "status=active&fields=name _id"
  );

  return (
    <div>
      <div className="card mx-auto max-w-5xl">
        <div className="border-b border-gray-200 2xl:p-4 p-3">
          <h2 className="font-bold 2xl:text-2xl text-xl text-textPrimary">
            Create Expense
          </h2>
        </div>
        <div className="2xl:px-4 px-3 2xl:py-5 py-4">
          <ExpenseForm expenseCategories={expenseCategories} />
        </div>
      </div>
    </div>
  );
}
