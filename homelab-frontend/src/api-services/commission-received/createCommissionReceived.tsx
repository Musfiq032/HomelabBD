import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createCommissionReceived = async (payload:any) => {
  const result = await fetchData(`commissions-received/create-commission-received`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
