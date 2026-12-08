import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllPermissions } from "@/api-services/permission/getAllPermissions";
import { getBonusReport } from "@/api-services/bonus/getBonusReport";
import PaidBonusTable from "./paidBonusTable";

export default async function PaidBonus(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "100";
  const query = searchParams["query"] ?? "";
  const bonus = searchParams["bonus"] ?? "";
  const user = await getUserServer();

  if (
    !["admin", "super_admin", "hr_admin", "account_admin"].includes(user!?.role)
  ) {
    redirect("/");
  }

  const permissions = await getAllPermissions(`name=hr-management&fields=name`);

  if (permissions?.data && permissions?.data.length > 0) {
    const expectedPemssion = permissions?.data[0]?._id;
    const usePermissions = user?.permission;

    if (
      !(
        user!.role === "super_admin" ||
        user!.role === "admin" ||
        user!.role === "hr_admin" ||
        (usePermissions && usePermissions.includes(expectedPemssion))
      )
    ) {
      redirect("/");
    }
  }

  const { data: bonuses, meta } = await getBonusReport(
    `sort=-createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}${bonus && `&bonus=${bonus}`
    }&include=disbursements&nestedFilter=true`
  );

  return (
    <div className="card pb-4">
      <PaidBonusTable
        bonuses={bonuses?.disbursements}
        user={user}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
