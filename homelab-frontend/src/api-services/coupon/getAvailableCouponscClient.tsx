import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const getAvailableCouponsClient = async (query: string = "") => {
  const result = await fetchData(
    `coupons/available?${query}`,
    {
      method: "GET",
       headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
      cache: 'no-store',
    },
    false
  );

  return result;
};
