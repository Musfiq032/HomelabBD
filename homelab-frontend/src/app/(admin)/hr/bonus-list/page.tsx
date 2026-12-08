import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllPermissions } from "@/api-services/permission/getAllPermissions";
import BonusListTable from "./bonusListTable";
import { getAllBonusLists } from "@/api-services/bonus-list/getAllBonusLists";

export default async function BonusList(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "100";
  const query = searchParams["query"] ?? "";
  const user = await getUserServer();

  if (!([
    "admin",
    "super_admin",
    "hr_admin",
    "account_admin"
  ].includes(user!?.role))) {
    redirect("/");
  }

  const permissions = await getAllPermissions(
    `name=hr-management&fields=name`
  );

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

  const { data: bonusLists, meta } = await getAllBonusLists(
    `sort=status -createdAt&page=${page}&limit=${limit}${query && `&search=${query}`}fields=name description createdAt amount type status updatedBy`
  );
  return (
    <div className="card pb-4">
      <BonusListTable
        bonusLists={bonusLists}
        user={user}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
