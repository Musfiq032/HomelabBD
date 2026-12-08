import React from "react";
import ServiceWiseSummaryTable from "./serviceWiseSummaryTable";
import { getUserServer } from "@/lib/user";
import { getOrderItemsServiceWiseSummary } from "@/api-services/accounts/getOrderItemsServiceWiseSummary";
import { redirect } from "next/navigation";

export default async function ServiceWiseSummary(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const startDate = searchParams["startDate"] ?? "";
  const endDate = searchParams["endDate"] ?? "";

    const user = await getUserServer();
    
    if (!([
        "admin",
        "super_admin",
        "account_admin",
        "hr_admin",
        "rent_collector",
    ].includes(user!?.role))) {
        redirect("/");
    }

  const { data } = await getOrderItemsServiceWiseSummary(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}`
  );

  return (
    <ServiceWiseSummaryTable
      serviceWiseSummaries={data}
      startDate={startDate}
      endDate={endDate}
      user={user}
    />
  );
}
