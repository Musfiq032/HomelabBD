import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createSMS = async (payload: any) => {
  const result = await fetchData(`smses/create-sms`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
