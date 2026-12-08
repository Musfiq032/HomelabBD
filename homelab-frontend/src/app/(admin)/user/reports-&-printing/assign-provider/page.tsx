import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllAssignedProviders } from "@/api-services/assigned-provider/getAllAssignedProviders";
import AssignedProviderTable from "./assignedProviderTable";

export default async function Commission(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "1000";
  const query = searchParams["query"] ?? "";
  const user = await getUserServer();

  const startDate = searchParams['startDate'] ?? ''
  const endDate = searchParams['endDate'] ?? ''

  if (!([
    "admin",
      "super_admin",
      "account_admin",
      "hr_admin",
      "rent_collector",
  ].includes(user!?.role))) {
    redirect("/");
  }

  if (
    !(
      user!.role === "super_admin" ||
      user!.role === "admin" ||
      user!.role === "account_admin" ||
      (user?.permissions && user?.permissions.includes('assigned-provider'))
    )
  ) {
    redirect("/");
  }

  const { data: assignedProviders, meta } = await getAllAssignedProviders(`createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID order.collectionCharge order.materialCost order.hospital.name status provider.name paymentStatus scheduledDate timeSlot`);

  return (
    <AssignedProviderTable
      assignedProviders={assignedProviders}
      totalPages={meta.total ?? 0}
      limit={Number(limit)}
      page={page}
      startDate={startDate}
      endDate={endDate}
    />
  );
}
