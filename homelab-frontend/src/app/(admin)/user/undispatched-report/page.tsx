import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllOrders } from "@/api-services/order/getAllOrders";
import UndispatchedReportTable from "./undispatchedReportTable";

export default async function UndispatchedReport(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "30";
  const query = searchParams["query"] ?? "";
  const user = await getUserServer();


  if (!["super_admin", "admin", "hr_admin", "account_admin", "rent_collector", "report_processor"].includes(user!.role)) {
    redirect("/");
  }

  if (!((user?.permission).includes('report-management'))) {
    redirect("/");
  }

  const { data: orders, meta } = await getAllOrders(
    `sort=-createdAt&reportDispatStatus=pending&status[ne]=canceled&reportMode[ne]=soft-copy&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID paymentStatus status createdAt orderItems.service patient.name patient.age patient.gender patient.thana hospital.name due`
  );

  return (
    <div className="card pb-4">
      <UndispatchedReportTable
        orders={orders}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
