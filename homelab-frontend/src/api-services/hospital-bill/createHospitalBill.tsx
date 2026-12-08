import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const createHospitalBill = async (payload:any) => {
  const result = await fetchData(`hospital-bills/create-hospital-bill`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
