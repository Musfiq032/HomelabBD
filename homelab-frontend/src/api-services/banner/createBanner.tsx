import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createBanner = async (payload: any) => {
  const result = await fetchData(`banners/create-banner`, {
    method: "POST",
    headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
