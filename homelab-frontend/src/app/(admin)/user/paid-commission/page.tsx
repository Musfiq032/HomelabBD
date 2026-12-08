import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import CommissionTable from "./commissionTable";
import { getAllCommissionsReceived } from "@/api-services/commission-received/getAllCommissionsReceived";

export default async function CommissionReceived(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "30";
  const query = searchParams["query"] ?? "";
  const user = await getUserServer();

  if (
    !(
      ["admin", "super_admin", "account_admin"].includes(user?.role ?? "") ||
      user?.permissions?.includes("commission-management")
    )
  ) {
    redirect("/");
  }

  const { data: commissions, meta } = await getAllCommissionsReceived(
    `sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID createdAt orderItems.service order.subtotal order.discountAmount order.collectionCharge order.materialCost order.total order.refundAmount order.receivedAmount order.due amount createdBy.name`
  );
  return (
    <div className="card pb-4">
      <CommissionTable
        commissions={commissions}
        user={user}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
