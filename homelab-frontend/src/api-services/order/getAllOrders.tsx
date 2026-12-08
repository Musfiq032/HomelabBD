import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllOrders = async (query: string = "") => {
  const result = await fetchData(
    `orders?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { tags: ["order"] },
      cache: 'no-store'
    },
    false
  );

  return result;
};
