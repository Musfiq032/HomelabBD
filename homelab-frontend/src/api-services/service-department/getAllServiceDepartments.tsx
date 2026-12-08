import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllServiceDepartments = async (query: string = "") => {
  const result = await fetchData(
    `service-departments?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["service-department"] },
    },
    false
  );

  return result;
};
