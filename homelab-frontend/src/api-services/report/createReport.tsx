import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createReport = async (payload: any) => {
  const result = await fetchData(`reports/create-report`, {
    method: "POST",
    headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
