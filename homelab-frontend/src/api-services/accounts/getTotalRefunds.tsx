import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getTotalRefunds = async (query: string = "") => {
  const result = await fetchData(
    `refunds/get-total-refunds?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["refund", "bill"] },
    },
    false
  );

  return result;
};
