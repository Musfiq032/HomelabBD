import { fetchData } from "@/lib/fetchData";
import { IDivision } from "@/types/bd";
import Cookies from 'js-cookie'

export const createDivision = async (payload: Partial<IDivision>) => {
  const result = await fetchData(`bd/divisions/create-division`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
