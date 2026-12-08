import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import ExpenseTable from "./expenseTable";
import { getAllExpenses } from "@/api-services/expense/getAllExpenses";

export default async function Expense(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const user = await getUserServer();

  const allowedRoles = new Set(["super_admin", "admin", "account_admin"]);
  if (!allowedRoles.has(user!?.role)) {
    redirect("/");
  }

  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "100";
  const query = searchParams["query"] ?? "";

  const { data: expenses, meta } = await getAllExpenses(
    `sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=expenseDate purpose description amount createdBy updatedBy createdAt updatedAt`
  );

  return (
    <div className="card pb-4 px-4">
      <ExpenseTable expenses={expenses} totalPages={meta.total ?? 0} limit={Number(limit)} />
    </div>
  );
}
