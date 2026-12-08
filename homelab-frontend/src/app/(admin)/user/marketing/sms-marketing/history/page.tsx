import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllSMSes } from "@/api-services/sms/getAllSMSes";
import SMSHistoryTable from "./SMSHistoryTable";

export default async function SMSHistory(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "25";
  const query = searchParams["query"] ?? "";
  const user = await getUserServer();

  if (
    !["super_admin", "admin", "hr_admin", "account_admin", "rent_collector", "receptionist", "general_user"].includes(user!?.role)
  ) {
    redirect("/");
  }

  if (
    !(
      user!.role === "super_admin" ||
      user!.role === "admin" ||
      (user?.permission && user?.permission.includes('marketing-management'))
    )
  ) {
    redirect("/");
  }

  const { data: smses, meta } = await getAllSMSes(
    `sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}`
  );

  return (
    <div className="card pb-4">
      <SMSHistoryTable
        smses={smses}
        user={user}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
