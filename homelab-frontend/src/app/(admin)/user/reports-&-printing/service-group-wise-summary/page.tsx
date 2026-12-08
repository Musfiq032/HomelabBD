import { getUserServer } from "@/lib/user";
import ServiceGroupWiseSummaryTable from "./serviceGroupWiseSummaryTable";
import { getOrderItemsServiceGroupWiseSummary } from "@/api-services/accounts/getOrderItemsServiceGroupWiseSummary";
import { redirect } from "next/navigation";

export default async function ServiceGroupWiseSummary(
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

  const { data } = await getOrderItemsServiceGroupWiseSummary(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}`
  );

  return (
    <ServiceGroupWiseSummaryTable
      serviceGroupWiseSummaries={data}
      startDate={startDate}
      endDate={endDate}
      user={user}
    />
  );
}
