import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllOrders } from "@/api-services/order/getAllOrders";
import CommissionTable from "./commissionTable";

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


  const { data: orders, meta } = await getAllOrders(
    `sort=-createdAt&commissionStatus=unpaid&status[ne]=canceled&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID subtotal discountAmount collectionCharge materialCost total due receivedAmount refundAmount payments paymentStatus status createdAt orderItems.service patient.name patient.age patient.gender patient.thana hospital.name`
  );
  return (
    <div className="card pb-4">
      <CommissionTable
        orders={orders}
        user={user}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
