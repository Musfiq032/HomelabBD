import { fetchData } from "@/lib/fetchData";
import { IDistrict } from "@/types/bd";
import Cookies from 'js-cookie'

export const createDistrict = async (payload: Partial<IDistrict>) => {
  const result = await fetchData(`bd/districts/create-district`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
