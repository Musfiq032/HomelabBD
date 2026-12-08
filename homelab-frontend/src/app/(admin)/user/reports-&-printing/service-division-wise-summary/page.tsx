import { getOrderItemsServiceDivisionWiseSummary } from "@/api-services/accounts/getOrderItemsServiceDivisionWiseSummary";
import ServiceDivisiontWiseSummaryTable from "./serviceDivisionWiseSummaryTable";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";

export default async function ServiceDivisionWiseSummary(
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

  const { data } = await getOrderItemsServiceDivisionWiseSummary(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}`
  );

  return (
    <ServiceDivisiontWiseSummaryTable
      serviceDivisionWiseSummaries={data}
      startDate={startDate}
      endDate={endDate}
      user={user}
    />
  );
}
