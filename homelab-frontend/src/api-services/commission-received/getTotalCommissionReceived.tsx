import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getTotalCommissionReceived = async (query: string = "") => {
  const result = await fetchData(
    `commissions-received/get-total-commission-received?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 60, tags: ["commission-received"] },
    },
    false
  );

  return result;
};
