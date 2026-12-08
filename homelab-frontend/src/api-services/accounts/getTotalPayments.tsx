import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getTotalPayments = async (query: string = "") => {
  const result = await fetchData(
    `payments/get-total-payments?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["payment", "bill"] },
    },
    false
  );

  return result;
};
