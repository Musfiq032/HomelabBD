import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import DispatchedReportTable from "./dispatchedReportTable";
import { getAllReportsDispatch } from "@/api-services/report-dispatch/getAllReportsDispatch";

export default async function DispatchedReport(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "100";
  const query = searchParams["query"] ?? "";
  const user = await getUserServer();

  if (!["super_admin", "admin", "hr_admin", "account_admin", "rent_collector", "report_processor"].includes(user!.role)) {
    redirect("/");
  }

  if (!((user?.permission).includes('report-management'))) {
    redirect("/");
  }


  const { data: dispatchedReports, meta } = await getAllReportsDispatch(
    `sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}&fields=ORDERID createdAt orderItems.service deliveryMethod note order.patient.name order.patient.age order.patient.gender createdBy.name&nestedFilter=true`
  );

  return (
    <div className="card pb-4">
      <DispatchedReportTable
        dispatchedReports={dispatchedReports}
        user={user}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
