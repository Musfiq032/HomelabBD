import { fetchData } from "@/lib/fetchData";
import Cookies from 'js-cookie'

export const updateDesignation = async (
  id: string,
  payload: Partial<any>
) => {
  const result = await fetchData(`designations/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": Cookies.get('accessToken')
    },
    body: JSON.stringify(payload),
  });

  return result;
};
