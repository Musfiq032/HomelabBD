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

  const { data: assignedProviders, meta } = await getAllAssignedProviders(`sort=-paidAt&page=${page}&limit=${limit}${query && `&search=${query}`}&paymentStatus=paid&status=completed&fields=ORDERID order.collectionCharge order.materialCost order.hospital.name status provider.name amount paidAt paidBy&nestedFilter=true`);
  
  return (
    <div className="card pb-4 px-4">
      <AssignedProviderTable assignedProviders={assignedProviders} totalPages={meta.total ?? 0} limit={Number(limit)} user={user} />
    </div>
  );
}
