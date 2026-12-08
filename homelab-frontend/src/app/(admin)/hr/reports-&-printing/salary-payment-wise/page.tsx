import React from "react";
import SalaryPaymenWiseTable from "./salaryPaymenWiseTable";
import { getAllSalaryPayments } from "@/api-services/salary-payment/getAllSalaryPayments";

export default async function SalaryEntryWise(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const startDate = searchParams["startDate"] ?? "";
  const endDate = searchParams["endDate"] ?? "";
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "1000";

  const { data, meta } = await getAllSalaryPayments(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}`
  );

  return (
    <SalaryPaymenWiseTable
      salaries={data}
      startDate={startDate}
      endDate={endDate}
      totalPages={meta.total ?? 0}
      limit={Number(limit)}
      page={page}
    />
  );
}
