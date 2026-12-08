import AssignedProviderTable from "./assignedProviderTable";
import { getAllAssignedProviders } from "@/api-services/assigned-provider/getAllAssignedProviders";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";

export default async function AssignedProvider(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const searchParams = await props.searchParams;

  const page = searchParams['page'] ?? '1'
  const limit = searchParams['limit'] ?? '30'
  const query = searchParams["query"] ?? "";

  const user = await getUserServer();

  if (!["super_admin", "admin", "account_admin"].includes(user!.role)) {
    redirect("/");
  }

  const { data: assignedProviders, meta } = await getAllAssignedProviders(`sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&paymentStatus=unpaid&status=completed&fields=ORDERID completedAt order.collectionCharge order.receivedAmount order.subtotal order.total order.discountAmount order.due order.materialCost order.refundAmount order.hospital.name status provider.name scheduledDate timeSlot cancellationReason canceledBy.name&nestedFilter=true`);


  return (
    <div className="card pb-4 px-4">
      <AssignedProviderTable assignedProviders={assignedProviders} totalPages={meta.total ?? 0} limit={Number(limit)} />
    </div>
  );
}
