import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllPermissions } from "@/api-services/permission/getAllPermissions";
import { getMonthlySalaryReport } from "@/api-services/salary/getMonthlySalaryReport";
import UnpaidSalaryTable from "./unpaidSalaryTable";

export default async function DueSalary(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "300";
  const month = searchParams["month"] ?? "";
  const year = searchParams["year"] ?? "";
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

  const { data: salaries, meta } = await getMonthlySalaryReport(
    `page=${page}&limit=${limit}${month && `&month=${month}`
    }${year && `&year=${year}`
    }&include=unpaidEmployees`
  );

  return (
    <div className="card pb-4">
      <UnpaidSalaryTable
        salaries={salaries?.unpaidEmployees}
        totalPages={meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
