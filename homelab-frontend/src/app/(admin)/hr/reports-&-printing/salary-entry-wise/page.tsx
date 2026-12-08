import React from "react";
import SalaryEntryWiseTable from "./salaryEntryWiseTable";
import { getAllSalaries } from "@/api-services/salary/getAllSalaries";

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

  const { data, meta } = await getAllSalaries(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}&fields=employee.name employeeId employee.designation employee.department createdAt month year salary deduction netSalary paid due`
  );

  return (
    <SalaryEntryWiseTable
      salaries={data}
      startDate={startDate}
      endDate={endDate}
      totalPages={meta.total ?? 0}
      limit={Number(limit)}
      page={page}
    />
  );
}
