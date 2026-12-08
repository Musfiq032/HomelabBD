import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllSalaryDecrements = async (query: string = "") => {
  const result = await fetchData(
    `salary-decrements?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["salary-decrement"] },
    },
    false
  );

  return result;
};
