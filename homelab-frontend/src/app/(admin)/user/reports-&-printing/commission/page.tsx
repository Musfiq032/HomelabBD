import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import CommissionTable from "./commissionTable";
import { getAllCommissionsReceived } from "@/api-services/commission-received/getAllCommissionsReceived";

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
      (user?.permissions && user?.permissions.includes('commission-management'))
    )
  ) {
    redirect("/");
  }

  const { data: commissions, meta } = await getAllCommissionsReceived(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID createdAt orderItems.service order.subtotal order.discountAmount order.collectionCharge order.materialCost order.total order.refundAmount order.receivedAmount order.due hospital amount`
  );

  return (
    <CommissionTable
      commissions={commissions}
      totalPages={meta.total ?? 0}
      limit={Number(limit)}
      page={page}
      startDate={startDate}
      endDate={endDate}
    />
  );
}
