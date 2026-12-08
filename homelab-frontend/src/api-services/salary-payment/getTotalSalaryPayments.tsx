import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getTotalSalaryPayments = async (query: string = "") => {
  const result = await fetchData(
    `salary-payments/get-total-payments?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["salary-payment"] },
    },
    false
  );

  return result;
};
