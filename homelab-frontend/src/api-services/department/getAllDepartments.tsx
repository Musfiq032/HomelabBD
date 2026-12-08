import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllDepartments = async (query: string = "") => {
  const result = await fetchData(
    `departments?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["department"] },
    },
    false
  );

  return result;
};
