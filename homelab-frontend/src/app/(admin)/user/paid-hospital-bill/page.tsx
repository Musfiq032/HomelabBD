import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllHospitalsBill } from "@/api-services/hospital-bill/getAllHospitalsBill";
import HospitalBillTable from "./hospitalBillTable";

export default async function PaidHospitalBill(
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
      user?.permissions?.includes("hospital-bill-management")
    )
  ) {
    redirect("/");
  }


  const { data: hospitalBills, meta } = await getAllHospitalsBill(
    `sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID createdAt orderItems.service order.subtotal order.discountAmount order.collectionCharge order.materialCost order.total order.refundAmount order.receivedAmount order.due amount createdBy.name`
  );
  return (
    <div className="card pb-4">
      <HospitalBillTable
        hospitalBills={hospitalBills}
        user={user}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
