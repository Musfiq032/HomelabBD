import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getSingleCoupon = async (id: string) => {
  const result = await fetchData(
    `coupons/${id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: (await cookies()).toString(),
      },
    },
    false
  );

  return result;
};
