import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getTotalExpenses = async (query: string = "") => {
  const result = await fetchData(
    `expenses/get-total-expenses?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["expense"] },
    },
    false
  );

  return result;
};
