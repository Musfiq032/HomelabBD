import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getTotalActiveEmployeesByDepartment = async () => {
  const result = await fetchData(
    `employees/get-employee-by-department`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["employee"] },
    },
    false
  );

  return result;
};
