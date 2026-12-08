import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const applyCoupons = async (payload: any) => {
  const result = await fetchData(`coupons/apply-coupon`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
