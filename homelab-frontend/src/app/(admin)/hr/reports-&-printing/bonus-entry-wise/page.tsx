import React from "react";
import BonusEntryWiseTable from "./bonusEntryWiseTable";
import { getAllBonuses } from "@/api-services/bonus/getAllBonuses";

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

  const { data, meta } = await getAllBonuses(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}&fields=employee.name employeeId employee.designation employee.department createdAt createdBy.email amount paymentMethod bonus`
  );

  return (
    <BonusEntryWiseTable
      bonuses={data}
      startDate={startDate}
      endDate={endDate}
      totalPages={meta.total ?? 0}
      limit={Number(limit)}
      page={page}
    />
  );
}
