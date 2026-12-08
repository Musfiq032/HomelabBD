import React from "react";
import { getTotalSalaryPayments } from "@/api-services/salary-payment/getTotalSalaryPayments";
import SalarySummaryTable from "./salarySummaryTable";
import { getUserServer } from "@/lib/user";

export default async function SalarySummary(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const startDate = searchParams["startDate"] ?? "";
  const endDate = searchParams["endDate"] ?? "";
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "1000";

  const user = await getUserServer()

  const { data } = await getTotalSalaryPayments(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}`
  );


  return (
    <SalarySummaryTable
      data={data}
      startDate={startDate}
      endDate={endDate}
      user={user}
    />
  );
}
