import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getMyOrders = async (query: string = "") => {
  const result = await fetchData(
    `orders/my-order?${query}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
      next: { revalidate: 0, tags: ["order"] },
    },
    false
  );

  return result;
};
