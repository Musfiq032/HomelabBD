import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllOrderItems = async (query: string = "") => {
  const result = await fetchData(
    `order-items?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { cache: 'no-store', tags: ["order-item"] },
    },
    false
  );

  return result;
};
