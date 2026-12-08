import { getUserServer } from "@/lib/user";
import { redirect } from "next/navigation";
import { getAllPermissions } from "@/api-services/permission/getAllPermissions";
import { getAllSalaryIncrements } from "@/api-services/salary-increment/getAllSalaryIncrements";
import SalaryIncrementTable from "./salaryIncrementTable";
import { getAllEmployees } from "@/api-services/employee/getAllEmployees";

export default async function SalaryIncrement(
  props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  }
) {
  const searchParams = await props.searchParams;
  const page = searchParams["page"] ?? "1";
  const limit = searchParams["limit"] ?? "100";
  const query = searchParams["query"] ?? "";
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

  const [employees, increments] = await Promise.all([
    getAllEmployees(
      "sort=name&status=active&fields=employeeId name designation salary baseSalary"
    ),
    await getAllSalaryIncrements(
      `sort=status name&page=${page}&limit=${limit}${query && `&search=${query}`
      }&nestedFilter=true`
    ),
  ]);

  return (
    <div className="card pb-4">
      <SalaryIncrementTable
        increments={increments?.data}
        employees={employees?.data}
        user={user}
        totalPages={increments?.meta.total ?? 0}
        limit={Number(limit)}
      />
    </div>
  );
}
