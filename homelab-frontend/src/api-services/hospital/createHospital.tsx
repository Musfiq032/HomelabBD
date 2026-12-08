import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createHospital = async (payload: any) => {
  const result = await fetchData(`hospitals/create-hospital`, {
    method: "POST",
    headers: {
      // "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: payload,
  });

  return result;
};
