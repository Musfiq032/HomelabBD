import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAllCoupons = async (query: string = "") => {
  const result = await fetchData(
    `coupons?${query}`,
    {
      method: "GET",
     headers: {
          "Content-Type": "application/json",
          Cookie: (await cookies()).toString(),
        },
      next: { revalidate: 0, tags: ["coupon"] },
    },
    false
  );

  return result;
};
