import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const updateBanner = async (
  id: string,
  payload: any
) => {
  const result = await fetchData(`banners/${id}`, {
    method: "PATCH",
    headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
