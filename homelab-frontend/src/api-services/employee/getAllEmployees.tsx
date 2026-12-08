import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllEmployees = async (query: string = "") => {
  const result = await fetchData(
    `employees?${query}`,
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
