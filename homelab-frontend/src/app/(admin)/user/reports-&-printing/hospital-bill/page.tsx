import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import CommissionTable from "./hospitalBillTable";
import { getAllCommissionsReceived } from "@/api-services/commission-received/getAllCommissionsReceived";
import { getAllHospitalsBill } from "@/api-services/hospital-bill/getAllHospitalsBill";
import HospitalBillTable from "./hospitalBillTable";

export default async function HospitalBill(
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
      (user?.permissions && user?.permissions.includes('hospital-bill-management'))
    )
  ) {
    redirect("/");
  }

  const { data: hospitalBills, meta } = await getAllHospitalsBill(
    `createdAt[gte]=${startDate}&createdAt[lte]=${endDate}&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID createdAt orderItems.service order.subtotal order.discountAmount order.collectionCharge order.materialCost order.total order.refundAmount order.receivedAmount order.due hospital amount`
  );

  return (
    <HospitalBillTable
      hospitalBills={hospitalBills}
      totalPages={meta.total ?? 0}
      limit={Number(limit)}
      page={page}
      startDate={startDate}
      endDate={endDate}
    />
  );
}
