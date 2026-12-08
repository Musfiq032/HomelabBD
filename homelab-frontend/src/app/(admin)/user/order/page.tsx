import OrdersTable from "./orderTable";
import { getAllOrders } from "@/api-services/order/getAllOrders";
import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";

export default async function Orders(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const searchParams = await props.searchParams;

  const page = searchParams['page'] ?? '1'
  const limit = searchParams['limit'] ?? '30'
  const query = searchParams["query"] ?? "";

  const user = await getUserServer();

  if (!["super_admin", "admin", "account_admin", "rent_collector"].includes(user!.role)) {
    redirect("/");
  }

  const { data: orders, meta } = await getAllOrders(`sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID subtotal discountAmount discountPercent collectionCharge materialCost total receivedAmount due receivedAmount refundAmount payments paymentStatus status createdAt orderItems.service patient.name patient.age patient.gender patient.thana hospital.name sampleCollectionDate timeSlot createdBy.name refundBy.name`);

  return (
    <div className="card pb-4 px-4">
      <OrdersTable orders={orders} totalPages={meta.total ?? 0} limit={Number(limit)} />
    </div>
  );
}
