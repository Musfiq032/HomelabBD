import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createDesignation = async (payload: Partial<any>) => {
  const result = await fetchData(`designations/create-designation`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
