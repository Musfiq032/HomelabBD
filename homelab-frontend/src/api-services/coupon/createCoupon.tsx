import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createCoupon = async (payload: any) => {
  const result = await fetchData(`coupons/create-coupon`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
