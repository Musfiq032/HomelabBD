import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getTotalProviderBills = async (query: string = "") => {
  const result = await fetchData(
    `assigned-providers/get-total-provider-bill?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { tags: ["assigned-provider"] },
    },
    false
  );

  return result;
};
