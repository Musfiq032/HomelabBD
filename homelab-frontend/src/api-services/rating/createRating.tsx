import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createRating = async (payload: any) => {
  const result = await fetchData(`ratings/create-rating`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
