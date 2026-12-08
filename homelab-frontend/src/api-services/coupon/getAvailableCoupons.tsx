import { fetchData } from "@/lib/fetchData";
import { cookies } from "next/headers";

export const getAvailableCoupons = async (query: string = "") => {
  const result = await fetchData(
    `coupons/available?${query}`,
    {
      method: "GET",
       headers: {
             "Content-Type": "application/json",
             Cookie: (await cookies()).toString(),
           },
      cache: 'no-store',
    },
    false
  );

  return result;
};
