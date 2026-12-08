import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const updateBonusList = async (
  id: string,
  payload: Partial<any>
) => {
  const result = await fetchData(`bonus-lists/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
