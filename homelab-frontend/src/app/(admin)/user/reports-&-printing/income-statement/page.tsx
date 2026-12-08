import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import React from "react";
import IncomeStatementTable from "./incomeStatementTable";
import { getTotalPayments } from "@/api-services/accounts/getTotalPayments";
import { getTotalRefunds } from "@/api-services/accounts/getTotalRefunds";
import { getTotalExpenses } from "@/api-services/expense/getTotalExpenses";
import { getTotalProviderBills } from "@/api-services/assigned-provider/getTotalProviderBills";
import { getTotalCommissionReceived } from "@/api-services/commission-received/getTotalCommissionReceived";
import { getTotalHospitalBill } from "@/api-services/hospital-bill/getTotalHospitalBill";

export default async function IncomeStatement(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const startDate = searchParams["startDate"] ?? "";
  const endDate = searchParams["endDate"] ?? "";

  const user = await getUserServer();

  if (
    !(
      user!.role === "super_admin" ||
      user!.role === "admin" ||
      user!.role === "account_admin" 
    )
  ) {
    redirect("/");
  }

  const [
    totalpayments,
    totalRefunds,
    totalExpenses,
    totalProviderBills,
    CommissionsReceived,
    hospitalBill,
  ] = await Promise.all([
    getTotalPayments(`createdAt[gte]=${startDate}&createdAt[lte]=${endDate}`),
    getTotalRefunds(`createdAt[gte]=${startDate}&createdAt[lte]=${endDate}`),
    getTotalExpenses(
      `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}`
    ),
    getTotalProviderBills(
      `paidAt[gte]=${startDate}&paidAt[lte]=${endDate}&paymentStatus=paid`
    ),
    getTotalCommissionReceived(
      `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}`
    ),
    getTotalHospitalBill(
      `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}`
    ),
  ]);

  return (
    <div className="max-w-4xl mx-auto">
      <IncomeStatementTable
        refunds={totalRefunds?.data}
        payments={totalpayments?.data}
        expenses={totalExpenses?.data}
        providerBills={totalProviderBills?.data}
        hospitalBill={hospitalBill?.data}
        commissions={CommissionsReceived?.data}
        startDate={startDate}
        endDate={endDate}
        user={user}
      />
    </div>
  );
}
