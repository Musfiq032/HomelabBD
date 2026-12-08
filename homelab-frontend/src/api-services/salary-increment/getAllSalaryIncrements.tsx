import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllSalaryIncrements = async (query: string = "") => {
  const result = await fetchData(
    `salary-increments?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["salary-increment"] },
    },
    false
  );

  return result;
};
