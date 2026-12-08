import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllSalaryPayments = async (query: string = "") => {
  const result = await fetchData(
    `salary-payments?${query}`,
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
