import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllAssignedProviders } from "@/api-services/assigned-provider/getAllAssignedProviders";
import AssignedProviderPaymentTable from "./assignedProviderPaymentTable";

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
    "account_admin"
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

  const { data: assignedProviders, meta } = await getAllAssignedProviders(`paidAt[gte]=${startDate}&paidAt[lte]=${endDate}&paymentStatus=paid&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID order.hospital.name order.patient.address order.patient.thana order.collectionCharge order.materialCost amount status provider.name scheduledDate timeSlot paidBy paidAt`);

  return (
    <AssignedProviderPaymentTable
      assignedProviders={assignedProviders}
      totalPages={meta.total ?? 0}
      limit={Number(limit)}
      page={page}
      startDate={startDate}
      endDate={endDate}
    />
  );
}
